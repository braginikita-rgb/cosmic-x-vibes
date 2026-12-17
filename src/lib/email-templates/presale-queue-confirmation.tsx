import React from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { TemplateEntry } from "./registry";

interface Props {
  lang?: "ru" | "en";
  position?: number;
  artistName?: string;
}

const QueueConfirmationEmail = ({
  lang = "ru",
  position = 101,
  artistName = "ROCKET × LILDRUGHILL",
}: Props) => {
  const ru = lang === "ru";

  return (
    <Html lang={ru ? "ru" : "en"} dir="ltr">
      <Head />
      <Preview>
        {ru
          ? `Вы в очереди на ${artistName}. Ваш номер — ${position}.`
          : `You are in the queue for ${artistName}. Your number is ${position}.`}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={brandBlock}>
            <Text style={brand}>xXx Sound</Text>
          </Section>
          <Section style={content}>
            <Text style={eyebrow}>{artistName}</Text>
            <Heading style={heading}>{ru ? "Вы в очереди" : "You are in the queue"}</Heading>
            <Text style={text}>
              {ru
                ? "Спасибо за регистрацию. Ваше место в очереди на покупку билетов сохранено."
                : "Thank you for registering. Your place in the ticket queue has been saved."}
            </Text>
            <Section style={numberBlock}>
              <Text style={numberLabel}>{ru ? "Ваш номер" : "Your number"}</Text>
              <Text style={number}>{position}</Text>
            </Section>
            <Text style={text}>
              {ru
                ? "Сохраните это письмо. Мы сообщим вам, когда откроются продажи билетов."
                : "Keep this email. We will let you know when ticket sales open."}
            </Text>
            <Hr style={divider} />
            <Text style={footer}>xXx Sound · Europe Tour 2027</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export const template = {
  component: QueueConfirmationEmail,
  subject: (data: Record<string, any>) =>
    data["lang"] === "en"
      ? `Your ROCKET × LILDRUGHILL queue number is ${data["position"] ?? 101}`
      : `Ваш номер в очереди ROCKET × LILDRUGHILL — ${data["position"] ?? 101}`,
  displayName: "Presale queue confirmation",
  previewData: { lang: "ru", position: 101, artistName: "ROCKET × LILDRUGHILL" },
} satisfies TemplateEntry;

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Arial, sans-serif",
  margin: "0",
  padding: "24px 0",
};

const container = {
  backgroundColor: "#ffffff",
  border: "1px solid #e5e5e5",
  margin: "0 auto",
  maxWidth: "560px",
};

const brandBlock = {
  backgroundColor: "#111111",
  padding: "22px 32px",
};

const brand = {
  color: "#ffffff",
  fontSize: "24px",
  fontStyle: "italic",
  fontWeight: "900",
  letterSpacing: "-1px",
  margin: "0",
};

const content = { padding: "32px" };

const eyebrow = {
  color: "#c7371f",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "2px",
  margin: "0 0 18px",
  textTransform: "uppercase" as const,
};

const heading = {
  color: "#111111",
  fontSize: "30px",
  lineHeight: "1.15",
  margin: "0 0 18px",
  textTransform: "uppercase" as const,
};

const text = {
  color: "#333333",
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "0 0 20px",
};

const numberBlock = {
  backgroundColor: "#f5f5f5",
  borderLeft: "5px solid #c7371f",
  margin: "26px 0",
  padding: "22px 24px",
  textAlign: "center" as const,
};

const numberLabel = {
  color: "#555555",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "2px",
  margin: "0 0 8px",
  textTransform: "uppercase" as const,
};

const number = {
  color: "#c7371f",
  fontSize: "58px",
  fontWeight: "900",
  lineHeight: "1",
  margin: "0",
};

const divider = { borderColor: "#e5e5e5", margin: "28px 0 20px" };

const footer = {
  color: "#777777",
  fontSize: "12px",
  letterSpacing: "1px",
  margin: "0",
  textTransform: "uppercase" as const,
};
