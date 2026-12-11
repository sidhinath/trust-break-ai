export function formatShareMessage({
  riskLevel,
  fraudScore,
  scanType,
  content,
}: {
  riskLevel: string;
  fraudScore: number;
  scanType: string;
  content: string;
}): string {
  const threatEmoji = riskLevel === 'scam' ? '🚨' : riskLevel === 'suspicious' ? '⚠️' : '✅';
  const threatLabel = riskLevel === 'scam' ? 'SCAM DETECTED' : riskLevel === 'suspicious' ? 'SUSPICIOUS CONTENT' : 'SAFE';

  const scanTypeLabel = scanType === 'message' ? 'SMS/Message' :
                        scanType === 'link' ? 'URL/Link' :
                        scanType === 'screenshot' ? 'Screenshot' :
                        scanType.charAt(0).toUpperCase() + scanType.slice(1);

  const preview = content.length > 120 ? content.slice(0, 120) + '…' : content;

  return (
    `${threatEmoji} *TrustBreak AI Scam Alert* ${threatEmoji}\n\n` +
    `*Threat Level:* ${threatLabel}\n` +
    `*Risk Score:* ${fraudScore}/100\n` +
    `*Type:* ${scanTypeLabel}\n\n` +
    `*Content Preview:*\n"${preview}"\n\n` +
    `🔍 Scanned by TrustBreak AI\n` +
    `🛡️ Stay safe — don't click, don't share, don't pay.\n` +
    `📱 Get protected: https://trustbreak.ai`
  );
}