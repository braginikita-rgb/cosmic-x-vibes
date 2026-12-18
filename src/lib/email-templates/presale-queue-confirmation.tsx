import React from "react";
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { presaleUnsubscribeMailto } from "../presale-queue";
import type { TemplateEntry } from "./registry";

interface Props {
  lang?: "ru" | "en";
  position?: number;
}

const PRIVACY_URL = "https://xxxsoundxxx.com/privacy-policy";
const CONTACT = "info@xxxsoundxxx.com";

/** Deliberately says nothing about who is playing, where or when: the reveal happens on the site. */
const COPY = {
  ru: {
    subject: "Ты в списке. Следи за таймером",
    preview: "Твой номер в очереди внутри",
    heading: "Ты в списке",
    thanks: "Спасибо за PRE ORDER. Мы получили твою заявку.",
    numberLabel: "Твой номер в очереди",
    numberPrefix: "№",
    hint: "Первая подсказка уже была на цепи. Три буквы. Когда на таймере останутся одни нули, всё станет ясно. Жди письма о старте продаж.",
    note: "Запись в очередь не бронирует билет. Оплата не списывалась.",
    withdraw: "Чтобы отписаться, отозвать согласие или выйти из очереди, напиши нам письмо с темой «PRE ORDER: отписка» на",
    manual: "Запросы обрабатываем вручную.",
    privacy: "Политика конфиденциальности",
  },
  en: {
    subject: "You're on the list. Watch the timer",
    preview: "Your queue number is inside",
    heading: "You're on the list",
    thanks: "Thanks for your PRE ORDER. We've received your request.",
    numberLabel: "Your queue number",
    numberPrefix: "No.",
    hint: "The first hint was already on the chain. Three letters. When the timer shows nothing but zeros, everything will become clear. Watch for the email about the start of sales.",
    note: "Joining the queue does not reserve a ticket. No payment has been taken.",
    withdraw: "To unsubscribe, withdraw your consent or leave the queue, email us with the subject “PRE ORDER: unsubscribe” at",
    manual: "We handle these requests by hand.",
    privacy: "Privacy Policy",
  },
} as const;

const QueueConfirmationEmail = ({ lang = "ru", position = 230 }: Props) => {
  const locale = lang === "en" ? "en" : "ru";
  const t = COPY[locale];

  return (
    <Html lang={lang === "en" ? "en" : "ru"} dir="ltr">
      <Head />
      <Preview>{t.preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Text style={brand}>xXx Sound</Text>
          <Heading style={heading}>{t.heading}</Heading>
          <Text style={text}>{t.thanks}</Text>
          <Section style={numberBlock}>
            <Text style={numberLabel}>{t.numberLabel}</Text>
            <Text style={number}>
              {t.numberPrefix} {position}
            </Text>
          </Section>
          <Text style={text}>{t.hint}</Text>
          <Hr style={divider} />
          <Text style={small}>{t.note}</Text>
          <Text style={small}>
            {t.withdraw}{" "}
            <Link href={presaleUnsubscribeMailto(locale)} style={link}>
              {CONTACT}
            </Link>
            . {t.manual}{" "}
            <Link href={PRIVACY_URL} style={link}>
              {t.privacy}
            </Link>
          </Text>
          <Text style={small}>xXx Sound · GI Invest GmbH</Text>
        </Container>
      </Body>
    </Html>
  );
};

export const template = {
  component: QueueConfirmationEmail,
  subject: (data: Record<string, any>) => COPY[data["lang"] === "en" ? "en" : "ru"].subject,
  displayName: "Presale queue confirmation",
  previewData: { lang: "ru", position: 230 },
} satisfies TemplateEntry;

const main = {
  backgroundColor: "#ffffff",
  fontFamily: "Arial, Helvetica, sans-serif",
  margin: "0",
  padding: "24px 0",
};

const container = {
  backgroundColor: "#0a0a0a",
  margin: "0 auto",
  maxWidth: "560px",
  padding: "36px 32px 28px",
};

const brand = {
  color: "#ffffff",
  fontSize: "22px",
  fontStyle: "italic",
  fontWeight: "900",
  letterSpacing: "-1px",
  margin: "0 0 36px",
};

const heading = {
  color: "#ffffff",
  fontSize: "32px",
  fontWeight: "900",
  lineHeight: "1.1",
  margin: "0 0 16px",
  textTransform: "uppercase" as const,
};

const text = {
  color: "#e6e6e6",
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "0 0 20px",
};

const numberBlock = {
  borderBottom: "1px solid #333333",
  borderTop: "1px solid #333333",
  margin: "28px 0",
  padding: "24px 0",
  textAlign: "center" as const,
};

const numberLabel = {
  color: "#ffffff",
  fontSize: "12px",
  fontWeight: "700",
  letterSpacing: "3px",
  margin: "0 0 10px",
  textTransform: "uppercase" as const,
};

const number = {
  color: "#ff3b26",
  fontSize: "60px",
  fontWeight: "900",
  lineHeight: "1",
  margin: "0",
};

const divider = { borderColor: "#333333", margin: "28px 0 20px" };

const small = {
  color: "#b3b3b3",
  fontSize: "13px",
  lineHeight: "1.6",
  margin: "0 0 10px",
};

const link = { color: "#ffffff", textDecoration: "underline" };
