import { App, Modal, Notice, Setting, MarkdownView } from "obsidian";
import type FormulaAIPlugin from "./main";
import { wrap } from "./ai";
import type { FormulaFormat } from "./settings";

export class FormulaModal extends Modal {
  private query = "";
  private format: FormulaFormat;
  private busy = false;
  private lastResult = "";
  private resultEl!: HTMLElement;
  private generateBtn!: HTMLButtonElement;
  /** 本次打开是否由「选中文字转公式」触发（有外部输入，不回填记忆） */
  private fromPreset = false;

  constructor(
    app: App,
    private plugin: FormulaAIPlugin,
    private preset = ""
  ) {
    super(app);
    this.format = plugin.settings.defaultFormat;

    if (preset) {
      // 命令「把选中文字转成 LaTeX」：以选中文字为准，不回填旧结果
      this.fromPreset = true;
      this.query = preset;
      this.format = preset.length > 24 ? "block" : plugin.settings.defaultFormat;
      return;
    }

    const mem = plugin.settings.rememberLast ? plugin.settings.lastMemory : null;
    if (mem && mem.result) {
      this.query = mem.query;
      this.lastResult = mem.result;
      this.format = mem.format ?? plugin.settings.defaultFormat;
    }
  }

  /** 记忆简介，如「上次：二次方程求根公式 · 3 分钟前」 */
  private memoryHint(): string {
    const mem = this.plugin.settings.lastMemory;
    if (!mem || !mem.result) return "";
    const ago = this.ago(mem.at);
    const q = mem.query.length > 18 ? mem.query.slice(0, 18) + "…" : mem.query;
    return `上次：${q}${ago ? " · " + ago : ""}`;
  }

  private ago(at: number): string {
    if (!at) return "";
    const m = Math.floor((Date.now() - at) / 60000);
    if (m < 1) return "刚刚";
    if (m < 60) return `${m} 分钟前`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} 小时前`;
    return `${Math.floor(h / 24)} 天前`;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.addClass("formula-ai-modal");

    new Setting(contentEl).setName("AI 公式生成").setHeading();

    new Setting(contentEl)
      .setName("公式名称")
      .setDesc("例如：二次方程求根公式 / 欧拉公式 / 贝叶斯定理 / 洛伦兹变换")
      .addText((t) => {
        t.setPlaceholder("输入公式的中文或英文名…")
          .setValue(this.query)
          .onChange((v) => (this.query = v));
        t.inputEl.addEventListener("keydown", (e: KeyboardEvent) => {
          if (e.key === "Enter" && !e.isComposing) void this.run();
        });
        window.setTimeout(() => t.inputEl.focus(), 30);
      });

    new Setting(contentEl).setName("插入形式").addDropdown((d) =>
      d
        .addOption("inline", "行内  $...$")
        .addOption("block", "块级  $$...$$")
        .setValue(this.format)
        .onChange((v) => {
          this.format = v as FormulaFormat;
          this.paint();
        })
    );

    new Setting(contentEl)
      .addButton((b) => {
        this.generateBtn = b
          .setButtonText("生成")
          .setCta()
          .onClick(() => void this.run()).buttonEl;
      })
      .addButton((b) =>
        b.setButtonText("插入到光标处").onClick(() => this.insert())
      )
      .addButton((b) => b.setButtonText("复制").onClick(() => void this.copy()))
      .addExtraButton((b) =>
        b.setIcon("trash").setTooltip("清空记忆").onClick(() => void this.forget())
      )
      .addExtraButton((b) =>
        b.setIcon("cross").setTooltip("关闭").onClick(() => this.close())
      );

    new Setting(contentEl).setDesc(
      "生成后可切换「插入形式」实时改写包裹方式，再插入或复制。"
    );

    this.resultEl = contentEl.createDiv({
      cls: "formula-ai-result is-placeholder",
    });

    if (this.lastResult) {
      this.paint();
    } else {
      const hint = this.fromPreset ? "" : this.memoryHint();
      this.resultEl.setText(hint ? `结果将显示在这里（${hint}）` : "结果将显示在这里");
    }
  }

  /** 把当前公式名与结果写回插件设置并落盘，供下次打开回填 */
  private async remember(): Promise<void> {
    if (!this.plugin.settings.rememberLast) return;
    if (this.fromPreset) return;
    const q = this.query.trim();
    if (!q || !this.lastResult) return;
    this.plugin.settings.lastMemory = {
      query: q,
      result: this.lastResult,
      format: this.format,
      at: Date.now(),
    };
    await this.plugin.saveSettings();
  }

  /** 清空记忆（按钮调用） */
  private async forget(): Promise<void> {
    this.plugin.settings.lastMemory = null;
    await this.plugin.saveSettings();
    this.lastResult = "";
    this.resultEl.removeClass("is-error");
    this.resultEl.addClass("is-placeholder");
    this.resultEl.setText("已清空，结果将显示在这里");
    new Notice("已清空上一次的记忆");
  }

  /** 供命令强制指定形式（在 open 之前调用） */
  setFormat(f: FormulaFormat): this {
    this.format = f;
    return this;
  }

  private async run(): Promise<void> {
    const q = this.query.trim();
    if (!q) { new Notice("请先输入公式名称"); return; }
    if (!this.plugin.settings.apiKey) {
      new Notice("请先在设置里填写 API Key");
      return;
    }

    this.busy = true;
    this.generateBtn.disabled = true;
    this.generateBtn.setText("生成中…");
    this.resultEl.removeClass("is-error", "is-placeholder");
    this.resultEl.setText("正在请求模型…");

    try {
      this.lastResult = await this.plugin.ai.generate(q, this.format);
      this.paint();
      await this.remember();
    } catch (e) {
      this.resultEl.addClass("is-error");
      this.resultEl.setText(`生成失败：${(e as Error).message}`);
    } finally {
      this.busy = false;
      this.generateBtn.disabled = false;
      this.generateBtn.setText("生成");
    }
  }

  private paint(): void {
    if (!this.lastResult) return;
    this.resultEl.removeClass("is-error", "is-placeholder");
    this.resultEl.empty();
    this.resultEl.createEl("code", { text: wrap(this.lastResult, this.format) });
    const tip = this.resultEl.createEl("span", { cls: "formula-ai-preview" });
    tip.setText(
      this.format === "inline"
        ? "行内形式：与正文同一行渲染"
        : "块级形式：独立居中成行，前后会自动留空行"
    );
  }

  private insert(): void {
    if (!this.lastResult) { new Notice("还没有结果，请先生成"); return; }
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view) { new Notice("请先打开并聚焦一篇 Markdown 笔记"); return; }

    const raw = this.lastResult;
    const text =
      this.format === "inline" ? `$${raw}$` : `\n\n$$\n${raw}\n$$\n\n`;

    const editor = view.editor;
    editor.replaceRange(text, editor.getCursor());
    new Notice("已插入到光标处");
    this.close();
  }

  private async copy(): Promise<void> {
    if (!this.lastResult) { new Notice("还没有结果，请先生成"); return; }
    const text = wrap(this.lastResult, this.format);
    try {
      await navigator.clipboard.writeText(text);
      new Notice("已复制到剪贴板");
    } catch {
      this.resultEl.addClass("is-error");
      this.resultEl.setText("复制失败，请手动选中上方代码复制");
    }
  }

  onClose(): void {
    if (this.busy) new Notice("请求仍在进行，可在控制台查看结果");
    this.contentEl.empty();
    // 刻意不清 this.lastResult：记忆已由 remember() 落盘，
    // 这里清掉会让同一次会话内重复打开丢失当前结果。
  }
}
