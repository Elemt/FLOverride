const main = (config) => {
  // ================================================================
  // 1. 基础配置
  // ================================================================
  config["mixed-port"] = 7890;
  config["mode"] = "rule";
  config["unified-delay"] = true;
  config["tcp-concurrent"] = true;
  config["log-level"] = "error";
  config["ipv6"] = false;
  config["allow-lan"] = false;
  config["find-process-mode"] = "always";
  config["keep-alive-interval"] = 30;
  config["keep-alive-idle"] = 30;
  config["disable-keep-alive"] = false;
  config["geo-auto-update"] = true;
  config["geo-update-interval"] = 24;

  // ================================================================
  // 2. Profile
  // ================================================================
  config["profile"] = {
    "store-selected": true,
    "store-fake-ip": true
  };

  // ================================================================
  // 3. DNS (严格防泄露 + Fake-IP + 显式绑定代理出口)
  // ================================================================
  config["dns"] = {
    "enable": true,
    "listen": "127.0.0.1:1053",
    "prefer-h3": false,
    "ipv6": false,
    "enhanced-mode": "fake-ip",
    "fake-ip-range": "198.18.0.1/16",
    "fake-ip-filter": [
      "+.lan",
      "+.local",
      "+.localhost",
      "+.home.arpa",
      "+.wsyun.shop",
      "+.crchi.com",
      "time.*.com",
      "time.*.gov",
      "pool.ntp.org",
      "+.ntp.org.cn",
      "+.push.apple.com",
      "mesu.apple.com",
      "swscan.apple.com",
      "captive.apple.com",
      "connectivitycheck.gstatic.com",
      "connectivitycheck.android.com",
      "www.msftconnecttest.com",
      "www.msftncsi.com",
      "dns.msftncsi.com",
      "localhost.ptlogin2.qq.com"
      // 注意：已移除 +.stun.*.*，防止 WebRTC STUN 绕过 Fake-IP 泄露真实 IP
    ],
    "respect-rules": true,
    "default-nameserver": [
      "223.5.5.5",
      "119.29.29.29"
    ],
    // 海外 DNS 强制指定走代理，彻底杜绝泄露到本地运营商
    "nameserver": [
      "https://1.1.1.1/dns-query#一键代理",
      "https://8.8.8.8/dns-query#一键代理"
    ],
    "nameserver-policy": {
      "geosite:cn,private": [
        "https://223.5.5.5/dns-query#DIRECT",
        "https://doh.pub/dns-query#DIRECT"
      ],
      "+.wsyun.shop": [
        "https://223.5.5.5/dns-query#DIRECT",
        "https://doh.pub/dns-query#DIRECT"
      ],
      "+.crchi.com": [
        "https://223.5.5.5/dns-query#DIRECT",
        "https://doh.pub/dns-query#DIRECT"
      ]
    },
    "proxy-server-nameserver": [
      "https://223.5.5.5/dns-query",
      "https://doh.pub/dns-query"
    ],
    "direct-nameserver": [
      "https://223.5.5.5/dns-query",
      "https://doh.pub/dns-query"
    ]
  };

  // ================================================================
  // 4. TUN 虚拟网卡（同时接管 IPv4/IPv6，防止 Windows IPv6 DNS 绕过泄露）
  // ================================================================
  config["tun"] = {
    "enable": true,
    "device": "FlClash",
    "stack": "mixed",
    "dns-hijack": [
      "any:53",
      "tcp://any:53"
    ],
    "auto-route": true,
    "auto-detect-interface": true,
    "strict-route": true,
    "mtu": 1500,
    "inet4-address": [
      "172.19.0.1/30"
    ],
    // 接管本机 IPv6 流量进入 TUN 后由 ipv6:false 阻断，防止物理网卡偷跑 IPv6 DNS
    "inet6-address": [
      "fdfe:dcba:9876::1/126"
    ],
    "auto-redirect": false,
    "disable-icmp-forwarding": true
  };

  // ================================================================
  // 5. Sniffer 域名嗅探
  // ================================================================
  config["sniffer"] = {
    "enable": true,
    "parse-pure-ip": true,
    "force-dns-mapping": true,
    "override-destination": true,
    "sniff": {
      "HTTP": { "ports": [80, "8080-8880"] },
      "TLS": { "ports": [443, 8443] },
      "QUIC": { "ports": [443, 8443] }
    },
    "skip-domain": [
      "+.push.apple.com",
      "+.mijia.cloud"
    ]
  };

  // ================================================================
  // 6. NTP 时间同步
  // ================================================================
  config["ntp"] = {
    "enable": true,
    "write-to-system": false,
    "server": "time.apple.com",
    "port": 123,
    "interval": 30
  };

  // ================================================================
  // 7. 提取订阅中的所有单个节点
  // ================================================================
  const originalProxies = Array.isArray(config["proxies"]) ? config["proxies"] : [];
  const proxyNames = originalProxies
    .filter((proxy) => proxy && proxy.name)
    .map((proxy) => proxy.name);

  // ================================================================
  // 8. 图标配置
  // ================================================================
  const iconBaseURL = "https://cdn.jsdelivr.net/gh/Elemt/Perfect-Rules@main/Clash/icons/";
  const groupIcons = {
    "一键代理": "Proxy.png",
    "国内直连": "China.png",
    "Claude": "AI.png",
    "ChatGPT": "AI.png",
    "Google": "Google.png",
    "GitHub": "GitHub.png",
    "Telegram": "Telegram.png",
    "Apple": "Apple.png",
    "Microsoft": "Microsoft.png",
    "流媒体": "Netflix.png",
    "广告拦截": "Other.png"
  };
  function getGroupIcon(name) {
    return groupIcons[name] ? iconBaseURL + groupIcons[name] : undefined;
  }

  // ================================================================
  // 9. 远程规则集
  // ================================================================
  const ruleBaseURL = "https://cdn.jsdelivr.net/gh/Elemt/Perfect-Rules@main/Clash/rules/";
  function createRuleProvider(filename) {
    return {
      "type": "http",
      "behavior": "classical",
      "format": "yaml",
      "url": ruleBaseURL + filename,
      "path": "./rules/" + filename,
      "interval": 86400
    };
  }

  config["rule-providers"] = {
    "AI": createRuleProvider("ai.yaml"),
    "YouTube": createRuleProvider("youtube.yaml"),
    "Google": createRuleProvider("google.yaml"),
    "GitHub": createRuleProvider("github.yaml"),
    "Netflix": createRuleProvider("netflix.yaml"),
    "Disney": createRuleProvider("disney.yaml"),
    "Spotify": createRuleProvider("spotify.yaml"),
    "Telegram": createRuleProvider("telegram.yaml"),
    "Apple": createRuleProvider("apple.yaml"),
    "Microsoft": createRuleProvider("microsoft.yaml"),
    "Ads": createRuleProvider("ads.yaml")
  };

  // ================================================================
  // 10. 构建严格防直连策略组（绝不包含 DIRECT 选项，断线直接阻断）
  // ================================================================
  const strictProxyOptions = proxyNames.length > 0
    ? proxyNames.concat(["REJECT"])
    : ["REJECT"];

  function createSelectGroup(name, proxies) {
    const group = {
      "name": name,
      "type": "select",
      "proxies": proxies
    };
    const icon = getGroupIcon(name);
    if (icon) {
      group["icon"] = icon;
    }
    return group;
  }

  config["proxy-groups"] = [
    createSelectGroup("一键代理", strictProxyOptions),
    createSelectGroup("Google", strictProxyOptions),
    createSelectGroup("Claude", strictProxyOptions),
    createSelectGroup("ChatGPT", strictProxyOptions),
    createSelectGroup("GitHub", strictProxyOptions),
    createSelectGroup("Telegram", strictProxyOptions),
    createSelectGroup("流媒体", strictProxyOptions),
    createSelectGroup("Apple", strictProxyOptions),
    createSelectGroup("Microsoft", strictProxyOptions),
    createSelectGroup("国内直连", ["DIRECT"]),
    createSelectGroup("广告拦截", ["REJECT", "DIRECT"])
  ];

  // ================================================================
  // 11. 路由分流规则（严格按优先级从上到下匹配，断线直接阻断）
  // ================================================================
  config["rules"] = [
    // 0. 防 DNS 泄露 & 防 WebRTC STUN 泄露 & 防 QUIC 绕过
    // 拦截 DoT (853) 和浏览器偷连外部 DoH（不影响 Mihomo 自身内核 DNS）
    "DST-PORT,853,REJECT",
    "DOMAIN,dns.alidns.com,REJECT",
    "DOMAIN,doh.pub,REJECT",
    "DOMAIN,dns.pub,REJECT",
    "DOMAIN,doh.360.cn,REJECT",
    // 拦截浏览器的 UDP 443 (QUIC)，强制走标准 TCP HTTPS，防止绕过域名嗅探
    "AND,((NETWORK,UDP),(DST-PORT,443)),REJECT",
    // 拦截 WebRTC STUN 探测（保留 UDP 500/4500/3478 以免影响 Wi-Fi Calling / 语音）
    "DOMAIN-KEYWORD,stun,REJECT",
    "AND,((NETWORK,UDP),(DST-PORT,19302)),REJECT",
    // 如果这台电脑不需要 FaceTime/语音走 3478，可取消下面这行注释实现更彻底的 STUN 拦截：
    // "AND,((NETWORK,UDP),(DST-PORT,3478)),REJECT",

    // 1. 局域网与全部中转服务器本身防回环直连
    "DOMAIN-SUFFIX,lan,DIRECT",
    "DOMAIN-SUFFIX,local,DIRECT",
    "DOMAIN-SUFFIX,localhost,DIRECT",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "DOMAIN-SUFFIX,wsyun.shop,DIRECT",
    "DOMAIN-SUFFIX,crchi.com,DIRECT",
    "IP-CIDR,68.164.12.122/32,DIRECT,no-resolve",

    // 2. 广告拦截
    "RULE-SET,Ads,广告拦截",

    // 3. Claude 独立规则（完整补充版，置于 AI 与 Google 规则集之前确保最高优先级）
    "GEOSITE,anthropic,Claude",
    "DOMAIN-SUFFIX,claude.ai,Claude",
    "DOMAIN-SUFFIX,anthropic.com,Claude",
    "DOMAIN-SUFFIX,claude.com,Claude",
    "DOMAIN-SUFFIX,claudeusercontent.com,Claude",
    "DOMAIN-SUFFIX,claude.app,Claude",
    "DOMAIN-SUFFIX,claudemcpcontent.com,Claude",
    "DOMAIN-SUFFIX,clau.de,Claude",
    "DOMAIN-SUFFIX,claudemcpclient.com,Claude",
    "DOMAIN-SUFFIX,intercom.io,Claude",
    "DOMAIN-SUFFIX,intercomcdn.com,Claude",
    "DOMAIN-SUFFIX,intercomassets.com,Claude",
    "DOMAIN-SUFFIX,intercom-messenger.com,Claude",
    "DOMAIN-SUFFIX,siftscience.com,Claude",
    "DOMAIN-SUFFIX,claude.dev,Claude",
    "DOMAIN-SUFFIX,claude.site,Claude",
    "DOMAIN-SUFFIX,claudeacademy.com,Claude",
    "DOMAIN-SUFFIX,claude.new,Claude",
    "DOMAIN-SUFFIX,ant.dev,Claude",
    "DOMAIN-SUFFIX,anthropic.team,Claude",
    "DOMAIN-SUFFIX,antspace.dev,Claude",
    "DOMAIN-SUFFIX,chatbotclaude.com,Claude",
    "DOMAIN-SUFFIX,claudepages.dev,Claude",
    "DOMAIN-SUFFIX,claudestudio.com,Claude",
    "DOMAIN-SUFFIX,us5.datadoghq.com,Claude",
    "DOMAIN-SUFFIX,browser-intake-us5-datadoghq.com,Claude",
    "DOMAIN-SUFFIX,r.stripe.com,Claude",
    "DOMAIN-SUFFIX,us.sentry.io,Claude",
    "DOMAIN-SUFFIX,fcmtoken.googleapis.com,Claude",
    "DOMAIN-SUFFIX,servd-anthropic-website.b-cdn.net,Claude",
    "DOMAIN-SUFFIX,anthropic.auth0.com,Claude",
    "DOMAIN-SUFFIX,anthropic-com.ghost.io,Claude",
    "DOMAIN-SUFFIX,anthropic.com.cdn.cloudflare.net,Claude",
    "IP-CIDR,34.8.0.0/16,Claude,no-resolve",
    "IP-CIDR,160.79.104.0/21,Claude,no-resolve",
    "IP-CIDR,153.61.208.0/20,Claude,no-resolve",
    "IP-CIDR,153.61.224.0/22,Claude,no-resolve",
    // Claude 人机验证 / KYC / 统计防风控关联域名
    "DOMAIN-SUFFIX,hcaptcha.com,Claude",
    "DOMAIN-SUFFIX,challenges.cloudflare.com,Claude",
    "DOMAIN-SUFFIX,withpersona.com,Claude",
    "DOMAIN-SUFFIX,yoti.com,Claude",
    "DOMAIN-SUFFIX,statsigapi.net,Claude",
    "DOMAIN-SUFFIX,cdn.usefathom.com,Claude",

    // 4. ChatGPT / OpenAI 统一固定节点规则
    "GEOSITE,openai,ChatGPT",
    "DOMAIN-SUFFIX,chatgpt.com,ChatGPT",
    "DOMAIN-SUFFIX,openai.com,ChatGPT",
    "DOMAIN-SUFFIX,oaistatic.com,ChatGPT",
    "DOMAIN-SUFFIX,oaiusercontent.com,ChatGPT",
    "RULE-SET,AI,ChatGPT",

    // 5. Google 全系列规则（含 YouTube、Gemini、Antigravity，断线直接阻断）
    "GEOSITE,google,Google",
    "GEOSITE,youtube,Google",
    "DOMAIN-KEYWORD,google,Google",
    "DOMAIN-KEYWORD,gstatic,Google",
    "DOMAIN-KEYWORD,googleapis,Google",
    "DOMAIN-KEYWORD,antigravity,Google",
    "RULE-SET,YouTube,Google",
    "RULE-SET,Google,Google",

    // 6. 其他外网服务分流
    "RULE-SET,GitHub,GitHub",
    "RULE-SET,Telegram,Telegram",
    "RULE-SET,Netflix,流媒体",
    "RULE-SET,Disney,流媒体",
    "RULE-SET,Spotify,流媒体",
    "RULE-SET,Apple,Apple",
    "RULE-SET,Microsoft,Microsoft",

    // 7. 仅限明确的中国大陆及私有内网走直连
    "GEOSITE,private,国内直连",
    "GEOIP,private,国内直连,no-resolve",
    "GEOSITE,cn,国内直连",
    "GEOIP,cn,国内直连,no-resolve",

    // 8. 终极兜底：所有未匹配流量强制走一键代理（组内无 DIRECT，节点异常直接断网）
    "MATCH,一键代理"
  ];

  return config;
};
