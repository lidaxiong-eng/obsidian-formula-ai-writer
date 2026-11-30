import { App, PluginSettingTab, Setting } from "obsidian";
import type FormulaAIPlugin from "./main";

export type FormulaFormat = "inline" | "block";

/** 单条生成记忆：公式名 + 产出，用于重开弹窗时回填 */
export interface FormulaMemory {
  query: string;
  result: string;
  format: FormulaFormat;
  at: number;
}

export interface FormulaAISettings {
  apiKey: string;
  baseUrl: string;
  model: string;
  defaultFormat: FormulaFormat;
  temperature: number;
  /** 是否记住上一次输入的公式名与生成结果 */
  rememberLast: boolean;
  /** 上一次的生成结果（仅在 rememberLast 为 true 时写入） */
  lastMemory: FormulaMemory | null;
}

export const DEFAULT_SETTINGS: FormulaAISettings = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  defaultFormat: "inline",
  temperature: 0.2,
  rememberLast: true,
  lastMemory: null,
};

export class FormulaSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: FormulaAIPlugin) {
    super(app, plugin);
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    // 刻意不用任何分组标题（setHeading 或 h2 都不用）：
    // Obsidian 1.5.x 下分组标题会把后续条目折进默认收起的 <details>，
    // 表现就是设置页只剩标题一行。直接平铺，兼容性最好。

    new Setting(containerEl)
      .setName("API Key")
      .setDesc("以 sk- 开头的密钥，仅保存在本机此库的配置文件中。")
      .addText((t) => {
        t.setPlaceholder("sk-…")
          .setValue(this.plugin.settings.apiKey)
          .onChange(async (v) => {
            this.plugin.settings.apiKey = v.trim();
            await this.plugin.saveSettings();
          });
        // 密码型输入框：输入与回显均为掩码，凭据不落在屏幕上
        t.inputEl.type = "password";
        t.inputEl.autocomplete = "off";
      });

    new Setting(containerEl)
      .setName("Base URL")
      .setDesc("任何 OpenAI 兼容端点。填到 /v1 为止，不要带 /chat/completions。")
      .addText((t) => {
        t.setPlaceholder("https://api.openai.com/v1")
          .setValue(this.plugin.settings.baseUrl)
          .onChange(async (v) => {
            this.plugin.settings.baseUrl = v.trim().replace(/\/+$/, "");
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("模型名")
      .setDesc("例如 gpt-4o-mini、deepseek-chat、qwen-plus、glm-4-flash。")
      .addText((t) => {
        t.setPlaceholder("gpt-4o-mini")
          .setValue(this.plugin.settings.model)
          .onChange(async (v) => {
            this.plugin.settings.model = v.trim();
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("默认插入形式")
      .setDesc("行内公式为 $...$，块级公式为单独成行的 $$...$$。")
      .addDropdown((d) =>
        d
          .addOption("inline", "行内 $...$")
          .addOption("block", "块级 $$...$$")
          .setValue(this.plugin.settings.defaultFormat)
          .onChange(async (v) => {
            this.plugin.settings.defaultFormat = v as FormulaFormat;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("温度")
      .setDesc("越低越稳定，公式识别建议 0～0.3。")
      .addSlider((s) =>
        s
          .setLimits(0, 1, 0.05)
          .setValue(this.plugin.settings.temperature)
                    .onChange(async (v) => {
            this.plugin.settings.temperature = v;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("记忆上一次结果")
      .setDesc(
        "开启后，重新打开生成器会自动填回上次的公式名称与生成结果，可直接改字重生成或再次插入；关闭则每次从空白开始。"
      )
      .addToggle((tg) =>
        tg
          .setValue(this.plugin.settings.rememberLast)
          .onChange(async (v) => {
            this.plugin.settings.rememberLast = v;
            if (!v) this.plugin.settings.lastMemory = null;
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("常见问题")
      .setDesc(
        "插入后没有渲染？确认「设置 → 编辑器」里开启了 TeX 数学语法支持；块级公式前后需各留一个空行。"
      );
  }
}
