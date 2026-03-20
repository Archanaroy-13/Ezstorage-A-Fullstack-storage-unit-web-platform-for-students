const QRCode = require("qrcode");

const generateQRCode = async (bookingId) => {
  try {
    const qrData = JSON.stringify({
      bookingId,
      platform: "EZStorage",
      timestamp: new Date().toISOString(),
    });
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: { dark: "#1a1a2e", light: "#ffffff" },
    });
    return { qrCode: qrCodeDataURL, qrCodeData: qrData };
  } catch (err) {
    throw new Error("QR Code generation failed: " + err.message);
  }
};

module.exports = { generateQRCode };
