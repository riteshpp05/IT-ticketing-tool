import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html>
      <Head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="description"
          content="Abhiyanta ServiceHub - IT Service Management Portal"
        />
        <meta name="keywords" content="ITSM, ServiceHub, Abhiyanta, IT Support, Tickets, Helpdesk" />

        <meta name="theme-color" content="#2563eb" />
        <link rel="manifest" href="/manifest.json" />

        <link href="/favicon/favicon.ico" rel="icon" />
        <link
          href="/favicon/favicon-16x16.png"
          rel="icon"
          type="image/png"
          sizes="16x16"
        />
        <link
          href="/favicon/favicon-32x32.png"
          rel="icon"
          type="image/png"
          sizes="32x32"
        />
        <link rel="apple-touch-icon" href="/apple-icon.png"></link>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
