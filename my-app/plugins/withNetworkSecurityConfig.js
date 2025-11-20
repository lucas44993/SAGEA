const { withAndroidManifest } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const withNetworkSecurityConfig = (config) => {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const { manifest } = androidManifest;

    if (!manifest.application) {
      manifest.application = [{}];
    }

    const application = manifest.application[0];
    
    application.$['android:usesCleartextTraffic'] = 'true';
    application.$['android:networkSecurityConfig'] = '@xml/network_security_config';

    const xmlDir = path.join(
      config.modRequest.platformProjectRoot,
      'app/src/main/res/xml'
    );

    if (!fs.existsSync(xmlDir)) {
      fs.mkdirSync(xmlDir, { recursive: true });
    }

    const networkSecurityConfigPath = path.join(
      xmlDir,
      'network_security_config.xml'
    );

    const allowedDomains = [
      'localhost',
      '10.0.2.2',
      '127.0.0.1',
    ].map(domain => `        <domain includeSubdomains="true">${domain}</domain>`).join('\n');

    const networkSecurityConfigContent = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
${allowedDomains}
    </domain-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>`;

    fs.writeFileSync(networkSecurityConfigPath, networkSecurityConfigContent);

    return config;
  });
};

module.exports = withNetworkSecurityConfig;

