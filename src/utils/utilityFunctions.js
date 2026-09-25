const getIpAddress = (req) => {
  let ipAddress =
    req.ip ||
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress;

  if (ipAddress === "::1") return "127.0.0.1";

  if (ipAddress?.startsWith("::ffff:")) {
    ipAddress = ipAddress.replace("::ffff:", "");
  }

  return ipAddress;
};

const getIpKey = (ipAddress) => {
  return `ratelimit:${ipAddress}`;
};

export { getIpAddress, getIpKey };
