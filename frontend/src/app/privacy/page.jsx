import { SiteFooter } from "@/components/landing/SiteFooter";
import { SiteHeader } from "@/components/landing/SiteHeader";

export const metadata = { title: "Privacy" };

// Keep this page true: update it whenever we change what is stored or sent.
const sections = [
  {
    title: "What is stored",
    text: "Your name, your email, a protected form of your password that can't be turned back into the password, the time of your last login, your uploaded documents, and your chats.",
  },
  {
    title: "Who can see it",
    text: "Your documents and chats belong to your account, and other users can't open them. The administrator can see your name, your email, when you last logged in and how much you use the app, for example how many documents you have, but the app never shows them what is in your documents or chats. The person who runs this copy of Knowbase AI controls the computer and the database it is stored on.",
  },
  {
    title: "What is sent to an AI service",
    text: "Documents are read and indexed on the computer that runs Knowbase AI. When answers are written with Google Gemini, your question, recent messages from the chat and the matching passages are sent to Google. On the free plan, Google may use them to improve its products, and people at Google may read them. So don't ask about documents with sensitive or personal information while Gemini is on. When answers are written with the local AI model, nothing is sent.",
  },
  {
    title: "Cookies",
    text: "There is one cookie. It keeps you logged in for up to 7 days. There are no advertising or tracking cookies. If you choose a light or dark theme, your browser remembers that choice on your device.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 pt-10 pb-24 sm:px-6">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Privacy</h1>
        {sections.map((section) => (
          <section key={section.title} className="mt-10 max-w-prose">
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <p className="mt-2 text-muted">{section.text}</p>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
