import Link from "@/components/L";
import { getT } from "@/i18n/server";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <section className="contact">
      <div className="w">
        <div className="kicker">404</div>
        <h1 className="h1c">{t("nf404")}</h1>
        <p style={{ margin: "20px 0 28px", color: "var(--muted)" }}>{t("nfBody")}</p>
        <Link className="btn" href="/">{t("backHome")}</Link>
      </div>
    </section>
  );
}
