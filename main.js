/* formula-ai-writer */
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => FormulaAIPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/modal.ts
var import_obsidian2 = require("obsidian");

// src/ai.ts
var import_obsidian = require("obsidian");
var SYSTEM_PROMPT = `\u4F60\u662F LaTeX \u516C\u5F0F\u4E13\u5BB6\uFF0C\u670D\u52A1\u4E8E Obsidian \u7B14\u8BB0\u7528\u6237\u3002
\u7528\u6237\u4F1A\u7ED9\u51FA\u4E00\u4E2A\u516C\u5F0F\u7684\u540D\u79F0\u6216\u4E00\u53E5\u81EA\u7136\u8BED\u8A00\u63CF\u8FF0\uFF0C\u4F60\u53EA\u8FD4\u56DE\u8BE5\u516C\u5F0F\u7684 LaTeX \u4E3B\u4F53\u4EE3\u7801\u3002

\u4E25\u683C\u89C4\u5219\uFF1A
1. \u4E0D\u8981\u8F93\u51FA $ \u6216 $$ \u5B9A\u754C\u7B26\uFF1B
2. \u4E0D\u8981\u8F93\u51FA\u4EFB\u4F55\u89E3\u91CA\u3001\u6CE8\u91CA\u3001\u524D\u540E\u7F00\u6587\u5B57\uFF1B
3. \u4E0D\u8981\u7528 markdown \u4EE3\u7801\u5757\u5305\u88F9\uFF1B
4. \u8F93\u51FA\u5FC5\u987B\u5355\u884C\uFF0C\u9700\u8981\u6362\u884C\u7684\u5730\u65B9\u7528\u7A7A\u683C\u4EE3\u66FF\uFF1B
5. \u4F7F\u7528 Obsidian(MathJax) \u53EF\u89E3\u6790\u7684\u8BED\u6CD5\uFF1A\\frac{}{}\u3001\\int_{a}^{b}\u3001\\sum_{i=1}^{n}\u3001\\boldsymbol{}\u3001\\mathrm{}\u3001\\begin{cases}\u2026\\end{cases}\uFF1B
6. \u4E0D\u8981\u4F7F\u7528 \\newcommand\u3001\\def \u7B49\u81EA\u5B9A\u4E49\u547D\u4EE4\uFF0C\u4E5F\u4E0D\u8981\u7528 amsmath \u4E4B\u5916\u7684\u51B7\u95E8\u5B8F\u5305\u8BED\u6CD5\uFF1B
7. \u82E5\u7528\u6237\u63CF\u8FF0\u6709\u6B67\u4E49\uFF0C\u7ED9\u51FA\u6700\u5E38\u89C1\u3001\u6700\u6807\u51C6\u7684\u90A3\u4E2A\u5F62\u5F0F\u3002`;
var AIService = class {
  constructor(settings) {
    this.settings = settings;
  }
  async generate(query, format) {
    const s = this.settings;
    if (!s.apiKey) throw new Error("\u672A\u586B\u5199 API Key");
    const userMsg = format === "block" ? `\u8BF7\u7ED9\u51FA\u8FD9\u4E2A\u516C\u5F0F\u7684 LaTeX \u4E3B\u4F53\uFF08\u9002\u5408\u72EC\u7ACB\u6210\u884C\u7684\u591A\u884C\u5C55\u793A\uFF09\uFF1A${query}` : `\u8BF7\u7ED9\u51FA\u8FD9\u4E2A\u516C\u5F0F\u7684 LaTeX \u4E3B\u4F53\uFF08\u9002\u5408\u884C\u5185\u5D4C\u5165\u7684\u7D27\u51D1\u5355\u884C\u5F62\u5F0F\uFF09\uFF1A${query}`;
    const res = await (0, import_obsidian.requestUrl)({
      url: `${s.baseUrl}/chat/completions`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${s.apiKey}`
      },
      body: JSON.stringify({
        model: s.model,
        temperature: s.temperature,
        stream: false,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMsg }
        ]
      }),
      throw: false
    });
    if (res.status !== 200) {
      let detail = res.text ?? "";
      try {
        const j = res.json;
        if (j?.error?.message) detail = j.error.message;
      } catch {
      }
      const safe = detail.replace(/sk-[A-Za-z0-9_-]{6,}/g, "sk-***").slice(0, 120);
      throw new Error(`\u8BF7\u6C42\u5931\u8D25\uFF08${res.status}\uFF09${safe ? "\uFF1A" + safe : "\uFF0C\u8BF7\u68C0\u67E5 Base URL\u3001\u6A21\u578B\u540D\u4E0E API Key"}`);
    }
    const text = res.json?.choices?.[0]?.message?.content ?? "";
    const cleaned = this.clean(text);
    if (!cleaned) throw new Error("\u6A21\u578B\u8FD4\u56DE\u4E86\u7A7A\u5185\u5BB9\uFF0C\u6362\u4E2A\u8BF4\u6CD5\u518D\u8BD5\u4E00\u6B21");
    return cleaned;
  }
  /** 剥掉模型自作主张加的定界符、代码块、解释文字 */
  clean(t) {
    let s = (t ?? "").trim();
    const fence = s.match(/^```[a-zA-Z]*\s*([\s\S]*?)\s*```$/);
    if (fence) s = fence[1].trim();
    s = s.replace(/^\$\$([\s\S]*)\$\$$/, "$1").replace(/^\$([\s\S]*)\$$/, "$1");
    const lines = s.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length > 1) {
      const picked = lines.find((l) => /[\\=^{}_]/.test(l));
      if (picked) s = picked;
    }
    return s.replace(/\s+/g, " ").replace(/\$\$/g, "").trim();
  }
};
function wrap(raw, format) {
  return format === "inline" ? `$${raw}$` : `$$
${raw}
$$`;
}

// src/modal.ts
var FormulaModal = class extends import_obsidian2.Modal {
  constructor(app, plugin, preset = "") {
    super(app);
    this.plugin = plugin;
    this.preset = preset;
    this.query = "";
    this.busy = false;
    this.lastResult = "";
    this.format = plugin.settings.defaultFormat;
    this.query = preset;
    this.format = preset.length > 24 ? "block" : plugin.settings.defaultFormat;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("formula-ai-modal");
    new import_obsidian2.Setting(contentEl).setName("AI \u516C\u5F0F\u751F\u6210").setHeading();
    new import_obsidian2.Setting(contentEl).setName("\u516C\u5F0F\u540D\u79F0").setDesc("\u4F8B\u5982\uFF1A\u4E8C\u6B21\u65B9\u7A0B\u6C42\u6839\u516C\u5F0F / \u6B27\u62C9\u516C\u5F0F / \u8D1D\u53F6\u65AF\u5B9A\u7406 / \u6D1B\u4F26\u5179\u53D8\u6362").addText((t) => {
      t.setPlaceholder("\u8F93\u5165\u516C\u5F0F\u7684\u4E2D\u6587\u6216\u82F1\u6587\u540D\u2026").setValue(this.query).onChange((v) => this.query = v);
      t.inputEl.addClass("formula-ai-input");
      t.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing) void this.run();
      });
      window.setTimeout(() => t.inputEl.focus(), 30);
    });
    new import_obsidian2.Setting(contentEl).setName("\u63D2\u5165\u5F62\u5F0F").addDropdown(
      (d) => d.addOption("inline", "\u884C\u5185  $...$").addOption("block", "\u5757\u7EA7  $$...$$").setValue(this.format).onChange((v) => {
        this.format = v;
        this.paint();
      })
    );
    new import_obsidian2.Setting(contentEl).addButton((b) => {
      this.generateBtn = b.setButtonText("\u751F\u6210").setCta().onClick(() => void this.run()).buttonEl;
    }).addButton(
      (b) => b.setButtonText("\u63D2\u5165\u5230\u5149\u6807\u5904").onClick(() => this.insert())
    ).addButton((b) => b.setButtonText("\u590D\u5236").onClick(() => void this.copy())).addExtraButton(
      (b) => b.setIcon("cross").setTooltip("\u5173\u95ED").onClick(() => this.close())
    );
    new import_obsidian2.Setting(contentEl).setDesc(
      "\u751F\u6210\u540E\u53EF\u5207\u6362\u300C\u63D2\u5165\u5F62\u5F0F\u300D\u5B9E\u65F6\u6539\u5199\u5305\u88F9\u65B9\u5F0F\uFF0C\u518D\u63D2\u5165\u6216\u590D\u5236\u3002"
    );
    this.resultEl = contentEl.createDiv({
      cls: "formula-ai-result is-placeholder"
    });
    this.resultEl.setText("\u7ED3\u679C\u5C06\u663E\u793A\u5728\u8FD9\u91CC");
  }
  /** 供命令强制指定形式（在 open 之前调用） */
  setFormat(f) {
    this.format = f;
    return this;
  }
  async run() {
    const q = this.query.trim();
    if (!q) {
      new import_obsidian2.Notice("\u8BF7\u5148\u8F93\u5165\u516C\u5F0F\u540D\u79F0");
      return;
    }
    if (!this.plugin.settings.apiKey) {
      new import_obsidian2.Notice("\u8BF7\u5148\u5728\u8BBE\u7F6E\u91CC\u586B\u5199 API Key");
      return;
    }
    this.busy = true;
    this.generateBtn.disabled = true;
    this.generateBtn.setText("\u751F\u6210\u4E2D\u2026");
    this.resultEl.removeClass("is-error", "is-placeholder");
    this.resultEl.setText("\u6B63\u5728\u8BF7\u6C42\u6A21\u578B\u2026");
    try {
      this.lastResult = await this.plugin.ai.generate(q, this.format);
      this.paint();
    } catch (e) {
      this.resultEl.addClass("is-error");
      this.resultEl.setText(`\u751F\u6210\u5931\u8D25\uFF1A${e.message}`);
    } finally {
      this.busy = false;
      this.generateBtn.disabled = false;
      this.generateBtn.setText("\u751F\u6210");
    }
  }
  paint() {
    if (!this.lastResult) return;
    this.resultEl.removeClass("is-error", "is-placeholder");
    this.resultEl.empty();
    this.resultEl.createEl("code", { text: wrap(this.lastResult, this.format) });
    const tip = this.resultEl.createEl("span", { cls: "formula-ai-preview" });
    tip.setText(
      this.format === "inline" ? "\u884C\u5185\u5F62\u5F0F\uFF1A\u4E0E\u6B63\u6587\u540C\u4E00\u884C\u6E32\u67D3" : "\u5757\u7EA7\u5F62\u5F0F\uFF1A\u72EC\u7ACB\u5C45\u4E2D\u6210\u884C\uFF0C\u524D\u540E\u4F1A\u81EA\u52A8\u7559\u7A7A\u884C"
    );
  }
  insert() {
    if (!this.lastResult) {
      new import_obsidian2.Notice("\u8FD8\u6CA1\u6709\u7ED3\u679C\uFF0C\u8BF7\u5148\u751F\u6210");
      return;
    }
    const view = this.app.workspace.getActiveViewOfType(import_obsidian2.MarkdownView);
    if (!view) {
      new import_obsidian2.Notice("\u8BF7\u5148\u6253\u5F00\u5E76\u805A\u7126\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const raw = this.lastResult;
    const text = this.format === "inline" ? `$${raw}$` : `

$$
${raw}
$$

`;
    const editor = view.editor;
    editor.replaceRange(text, editor.getCursor());
    new import_obsidian2.Notice("\u5DF2\u63D2\u5165\u5230\u5149\u6807\u5904");
    this.close();
  }
  async copy() {
    if (!this.lastResult) {
      new import_obsidian2.Notice("\u8FD8\u6CA1\u6709\u7ED3\u679C\uFF0C\u8BF7\u5148\u751F\u6210");
      return;
    }
    const text = wrap(this.lastResult, this.format);
    try {
      await navigator.clipboard.writeText(text);
      new import_obsidian2.Notice("\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F");
    } catch {
      this.resultEl.addClass("is-error");
      this.resultEl.setText("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u9009\u4E2D\u4E0A\u65B9\u4EE3\u7801\u590D\u5236");
    }
  }
  onClose() {
    if (this.busy) new import_obsidian2.Notice("\u8BF7\u6C42\u4ECD\u5728\u8FDB\u884C\uFF0C\u53EF\u5728\u63A7\u5236\u53F0\u67E5\u770B\u7ED3\u679C");
    this.contentEl.empty();
    this.lastResult = "";
  }
};

// src/settings.ts
var import_obsidian3 = require("obsidian");
var DEFAULT_SETTINGS = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  defaultFormat: "inline",
  temperature: 0.2
};
var FormulaSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    new import_obsidian3.Setting(containerEl).setName("\u63A5\u53E3\u914D\u7F6E").setHeading();
    new import_obsidian3.Setting(containerEl).setName("API Key").setDesc("\u4EE5 sk- \u5F00\u5934\u7684\u5BC6\u94A5\uFF0C\u4EC5\u4FDD\u5B58\u5728\u672C\u673A\u6B64\u5E93\u7684\u914D\u7F6E\u6587\u4EF6\u4E2D\u3002").addText((t) => {
      t.setPlaceholder("sk-\u2026").setValue(this.plugin.settings.apiKey).onChange(async (v) => {
        this.plugin.settings.apiKey = v.trim();
        await this.plugin.saveSettings();
      });
      t.inputEl.type = "text";
      t.inputEl.autocomplete = "off";
      t.inputEl.addClass("formula-ai-key formula-ai-input");
    });
    new import_obsidian3.Setting(containerEl).setName("Base URL").setDesc("\u4EFB\u4F55 OpenAI \u517C\u5BB9\u7AEF\u70B9\u3002\u586B\u5230 /v1 \u4E3A\u6B62\uFF0C\u4E0D\u8981\u5E26 /chat/completions\u3002").addText((t) => {
      t.setPlaceholder("https://api.openai.com/v1").setValue(this.plugin.settings.baseUrl).onChange(async (v) => {
        this.plugin.settings.baseUrl = v.trim().replace(/\/+$/, "");
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian3.Setting(containerEl).setName("\u6A21\u578B\u540D").setDesc("\u4F8B\u5982 gpt-4o-mini\u3001deepseek-chat\u3001qwen-plus\u3001glm-4-flash\u3002").addText((t) => {
      t.setPlaceholder("gpt-4o-mini").setValue(this.plugin.settings.model).onChange(async (v) => {
        this.plugin.settings.model = v.trim();
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian3.Setting(containerEl).setName("\u9ED8\u8BA4\u63D2\u5165\u5F62\u5F0F").setDesc("\u884C\u5185\u516C\u5F0F\u4E3A $...$\uFF0C\u5757\u7EA7\u516C\u5F0F\u4E3A\u5355\u72EC\u6210\u884C\u7684 $$...$$\u3002").addDropdown(
      (d) => d.addOption("inline", "\u884C\u5185 $...$").addOption("block", "\u5757\u7EA7 $$...$$").setValue(this.plugin.settings.defaultFormat).onChange(async (v) => {
        this.plugin.settings.defaultFormat = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian3.Setting(containerEl).setName("\u6E29\u5EA6").setDesc("\u8D8A\u4F4E\u8D8A\u7A33\u5B9A\uFF0C\u516C\u5F0F\u8BC6\u522B\u5EFA\u8BAE 0\uFF5E0.3\u3002").addSlider(
      (s) => s.setLimits(0, 1, 0.05).setValue(this.plugin.settings.temperature).onChange(async (v) => {
        this.plugin.settings.temperature = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian3.Setting(containerEl).setName("\u5E38\u89C1\u95EE\u9898").setDesc(
      "\u63D2\u5165\u540E\u6CA1\u6709\u6E32\u67D3\uFF1F\u786E\u8BA4\u300C\u8BBE\u7F6E \u2192 \u7F16\u8F91\u5668\u300D\u91CC\u5F00\u542F\u4E86 TeX \u6570\u5B66\u8BED\u6CD5\u652F\u6301\uFF1B\u5757\u7EA7\u516C\u5F0F\u524D\u540E\u9700\u5404\u7559\u4E00\u4E2A\u7A7A\u884C\u3002"
    );
  }
};

// src/main.ts
var FormulaAIPlugin = class extends import_obsidian4.Plugin {
  async onload() {
    this.settings = Object.assign(
      {},
      DEFAULT_SETTINGS,
      await this.loadData()
    );
    this.ai = new AIService(this.settings);
    this.addRibbonIcon("sigma", "AI \u516C\u5F0F\u751F\u6210", () => this.open());
    this.addCommand({
      id: "open-formula-modal",
      name: "\u6253\u5F00 AI \u516C\u5F0F\u751F\u6210\u5668",
      editorCallback: () => this.open()
    });
    this.addCommand({
      id: "formula-from-selection",
      name: "\u628A\u9009\u4E2D\u6587\u5B57\u8F6C\u6210 LaTeX \u516C\u5F0F",
      editorCallback: (editor) => {
        const sel = editor.getSelection().trim();
        if (!sel) return new import_obsidian4.Notice("\u8BF7\u5148\u9009\u4E2D\u516C\u5F0F\u540D\u79F0\uFF0C\u518D\u6267\u884C\u6B64\u547D\u4EE4");
        new FormulaModal(this.app, this, sel).open();
      }
    });
    this.addCommand({
      id: "insert-formula-block",
      name: "\u751F\u6210\u5757\u7EA7\u516C\u5F0F\uFF08$$...$$\uFF09",
      editorCallback: () => this.open("block")
    });
    this.addSettingTab(new FormulaSettingTab(this.app, this));
  }
  open(force) {
    if (!this.settings.apiKey) {
      new import_obsidian4.Notice("\u8BF7\u5148\u5728\u8BBE\u7F6E\u91CC\u586B\u5199 API Key");
    }
    const modal = new FormulaModal(this.app, this);
    if (force) modal.setFormat(force);
    modal.open();
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.ai = new AIService(this.settings);
  }
  onunload() {
  }
};
