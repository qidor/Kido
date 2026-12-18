// FlClash 扩展脚本：Emby 直连规则库（rule-provider 版）
// 规则本体在 GitHub 仓库，FlClash 每小时自动拉取更新；
// 以后加新服只更新仓库文件，这个脚本不用再改。
// 用法：FlClash → 工具/配置 → 脚本 → 新建粘贴本文件，
// 再到配置卡片菜单 → 扩展 → 扩展脚本，选这个脚本并应用。
const main = (config) => {
  config["rule-providers"] = config["rule-providers"] || {};
  config["rule-providers"]["EmbyDirect"] = {
    type: "http",
    behavior: "classical",
    format: "yaml",
    url: "https://raw.githubusercontent.com/qidor/Kido/main/EmbyDirect-v2.yaml",
    path: "./ruleset/EmbyDirect-v2.yaml",
    interval: 3600,
  };
  config.rules = ["RULE-SET,EmbyDirect,DIRECT", ...(config.rules || [])];
  return config;
};
