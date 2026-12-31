import { Component, useEffect, type CSSProperties, type ReactNode } from "react";
import { StatusArt } from "./StatusArt";
import { STATUS_BACKGROUND, STATUS_EVENT, type StatusCode } from "../lib/status";

type Text = Record<StatusCode, [title: string, text: string]> & { home: string; retry: string };

const TEXT: Record<string, Text> = {
  en: {
    401: ["Please sign in", "You need an account to see this page."],
    403: ["No access", "Your account can't open this page."],
    404: ["Page not found", "The link is wrong, or the page was moved."],
    429: ["Too many requests", "Wait half a minute, then try again."],
    500: ["Something broke", "It's our fault, not yours. Try again in a moment."],
    503: ["Back soon", "The server is resting or being updated. This page will try again by itself."],
    offline: ["You're offline", "Check your internet. This page will reload when you're back."],
    home: "Go home",
    retry: "Try again",
  },
  ko: {
    401: ["로그인이 필요해요", "이 페이지를 보려면 계정이 필요해요."],
    403: ["접근할 수 없어요", "이 계정으로는 이 페이지를 열 수 없어요."],
    404: ["페이지를 찾을 수 없어요", "링크가 잘못되었거나 페이지가 이동했어요."],
    429: ["요청이 너무 많아요", "30초 정도 기다린 뒤 다시 시도해 주세요."],
    500: ["문제가 생겼어요", "저희 쪽 문제예요. 잠시 후 다시 시도해 주세요."],
    503: ["곧 돌아올게요", "서버가 잠시 쉬고 있거나 업데이트 중이에요. 자동으로 다시 시도할게요."],
    offline: ["인터넷이 끊겼어요", "인터넷 연결을 확인해 주세요. 다시 연결되면 자동으로 열려요."],
    home: "홈으로",
    retry: "다시 시도",
  },
  ru: {
    401: ["Нужно войти", "Чтобы открыть эту страницу, нужен аккаунт."],
    403: ["Нет доступа", "С этого аккаунта страницу открыть нельзя."],
    404: ["Страница не найдена", "Ссылка неверна, или страницу перенесли."],
    429: ["Слишком много запросов", "Подождите полминуты и попробуйте снова."],
    500: ["Что-то сломалось", "Это наша ошибка, не ваша. Попробуйте чуть позже."],
    503: ["Скоро вернёмся", "Сервер отдыхает или обновляется. Страница сама попробует снова."],
    offline: ["Нет интернета", "Проверьте подключение. Страница откроется, когда связь вернётся."],
    home: "На главную",
    retry: "Попробовать снова",
  },
  uz: {
    401: ["Avval tizimga kiring", "Bu sahifani ko'rish uchun akkaunt kerak."],
    403: ["Ruxsat yo'q", "Bu akkaunt bilan sahifani ochib bo'lmaydi."],
    404: ["Sahifa topilmadi", "Havola noto'g'ri yoki sahifa ko'chirilgan."],
    429: ["So'rovlar juda ko'p", "Yarim daqiqa kuting va qayta urinib ko'ring."],
    500: ["Nimadir buzildi", "Bu bizning xatomiz. Birozdan keyin qayta urinib ko'ring."],
    503: ["Tez orada qaytamiz", "Server dam olmoqda yoki yangilanmoqda. Sahifa o'zi qayta urinadi."],
    offline: ["Internet yo'q", "Internetni tekshiring. Aloqa qaytsa, sahifa o'zi ochiladi."],
    home: "Bosh sahifa",
    retry: "Qayta urinish",
  },
};

const page: CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 100,
  overflow: "auto",
  background: STATUS_BACKGROUND,
  color: "#e6edf3",
  colorScheme: "dark",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "safe center",
  gap: 12,
  padding: 24,
  textAlign: "center",
};
const button: CSSProperties = {
  padding: "10px 18px",
  border: "1px solid currentColor",
  borderRadius: 10,
  font: "inherit",
  fontSize: 14,
  fontWeight: 600,
  color: "inherit",
  background: "none",
  textDecoration: "none",
  cursor: "pointer",
};

function getText(): Text {
  const lang = localStorage.getItem("lang") ?? document.documentElement.lang;
  return TEXT[lang] ?? TEXT.en!;
}

const PREVIEW = /^\/(?:status\/)?(401|403|404|429|500|503|offline)$/;

function useReload(code: StatusCode) {
  useEffect(() => {
    if (PREVIEW.test(location.pathname)) return;
    const reload = () => location.reload();
    if (code === "offline") {
      window.addEventListener("online", reload);
      return () => window.removeEventListener("online", reload);
    }
    if (code !== 503) return;
    // Spread out, so everyone doesn't come back in the same second
    const id = setTimeout(reload, 30_000 + Math.random() * 15_000);
    return () => clearTimeout(id);
  }, [code]);
}

export function StatusPage({ code }: { code: StatusCode }) {
  useReload(code);
  const text = getText();
  const [title, body] = text[code];
  return (
    <main style={page}>
      <StatusArt code={code} />
      <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>{title}</h1>
      <p style={{ margin: 0, maxWidth: 360, opacity: 0.7 }}>{body}</p>
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        {(code === "offline" || code >= 429) && (
          <button type="button" style={button} onClick={() => location.reload()}>
            {text.retry}
          </button>
        )}
        <a href="/" style={button}>
          {text.home}
        </a>
      </div>
    </main>
  );
}

function codeFromPath(known?: RegExp): StatusCode | null {
  const preview = location.pathname.match(PREVIEW)?.[1];
  if (preview) return preview === "offline" ? preview : (Number(preview) as StatusCode);
  return known && !known.test(location.pathname) ? 404 : null;
}

interface Props {
  children: ReactNode;
  /** Paths that exist, for apps without a router. */
  known?: RegExp;
}

/** Shows a status page for showStatus(), a crash while rendering, an unknown path, or /<code>. */
export class StatusGate extends Component<Props, { code: StatusCode | null }> {
  override state = { code: codeFromPath(this.props.known) };

  static getDerivedStateFromError(): { code: StatusCode } {
    return { code: navigator.onLine ? 500 : "offline" };
  }

  private onStatus = (e: Event) => this.setState({ code: (e as CustomEvent<StatusCode>).detail });

  override componentDidMount() {
    window.addEventListener(STATUS_EVENT, this.onStatus);
  }

  override componentWillUnmount() {
    window.removeEventListener(STATUS_EVENT, this.onStatus);
  }

  override render() {
    return this.state.code ? <StatusPage code={this.state.code} /> : this.props.children;
  }
}
