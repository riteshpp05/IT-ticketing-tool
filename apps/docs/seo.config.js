const seoConfig = {
  metadataBase: new URL("https://abhiyanta.com"),
  title: {
    template: "Abhiyanta ServiceHub",
    default:
      "Abhiyanta ServiceHub - Enterprise IT Service & Ticketing Management",
  },
  description:
    "Abhiyanta ServiceHub provides streamlined IT ticketing and support service management.",
  themeColor: "#2563EB",
  openGraph: {
    images: "/og-image.png",
    url: "https://abhiyanta.com",
  },
  manifest: "/site.webmanifest",
  icons: [
    { rel: "icon", url: "/favicon.ico" },
    { rel: "apple-touch-icon", url: "/apple-touch-icon.png" },
    { rel: "mask-icon", url: "/favicon.ico" },
    { rel: "image/x-icon", url: "/favicon.ico" },
  ],
  twitter: {
    site: "@potts_dev",
    creator: "@potts_dev",
  },
};

export default seoConfig;