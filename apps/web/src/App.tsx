import React, { useEffect, useState } from "react";
import {
  SquaresFour,
  BookOpen,
  ChartLine,
  Gift,
  GearSix,
  SignIn,
  SignOut,
  ArrowRight,
  ArrowUpRight,
  BookmarkSimple,
  Bell,
  Clock,
  EnvelopeSimple,
  MagnifyingGlass,
  List,
  X,
  GraduationCap,
  Notebook,
  PencilLine,
  ShieldCheck,
  Users,
  WarningCircle,
  Database,
  Robot,
  ArrowClockwise,
  Sun,
  Moon,
} from "@phosphor-icons/react";
import "@fontsource-variable/manrope";
import courses from "./catalog.json";
import "./style.css";
type User = { id: string; name: string; role: "admin" | "student" };
async function api(url: string, body?: unknown) {
  const r = await fetch("/api/" + url, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const d = await r.json();
  if (!r.ok)
    throw Error(d.error || d.message || "Cette action est indisponible.");
  return d;
}
const sections = [
  { id: "accueil", title: "Mon espace", icon: SquaresFour },
  { id: "cours", title: "Mes cours", icon: BookOpen },
  { id: "progression", title: "Ma progression", icon: ChartLine },
  { id: "club", title: "Le club", icon: Gift },
];
export default function App() {
  const [page, setPage] = useState(location.hash.slice(1) || "accueil"),
    [user, setUser] = useState<User | null>(null),
    [menu, setMenu] = useState(false),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("tous"),
    [notice, setNotice] = useState(""),
    [dark, setDark] = useState(false),
    [saved, setSaved] = useState<number[]>(() => {
      try {
        return JSON.parse(localStorage.getItem("capcge:saved:v1") || "[]");
      } catch {
        return [];
      }
    });
  useEffect(() => {
    const f = () => {
      setPage(location.hash.slice(1) || "accueil");
      setMenu(false);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    api("me")
      .then(setUser)
      .catch(() => {});
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  function bookmark(n: number) {
    const next = saved.includes(n)
      ? saved.filter((x) => x !== n)
      : [...saved, n];
    setSaved(next);
    try {
      localStorage.setItem("capcge:saved:v1", JSON.stringify(next));
    } catch {
      setNotice("Les favoris restent disponibles pour cette visite.");
    }
  }
  const openCourse = (id: string) => {
    location.hash = user ? "atelier/" + id : "connexion";
  };
  const filtered = courses.filter(
    (c) =>
      (filter === "tous" ||
        (filter === "favoris" && saved.includes(c.number)) ||
        (filter === "methode" && c.number <= 31) ||
        (filter === "theme" && c.number >= 32)) &&
      c.title.toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")),
  );
  const features = [
    {
      title: "Comprendre le cours",
      text: "Une notion, un passage.",
      icon: BookOpen,
      to: "cours",
    },
    {
      title: "Passer Ã  la pratique",
      text: "Essayer, puis comprendre.",
      icon: PencilLine,
      to: "cours",
    },
    {
      title: "Avancer Ã  son rythme",
      text: "Retrouver sa progression.",
      icon: GraduationCap,
      to: "progression",
    },
  ];
  return (
    <>
      <a
        href="#main"
        className="skip"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Aller au contenu
      </a>
      <div className="app-frame">
        <aside
          className={"sidebar " + (menu ? "is-open" : "")}
          aria-label="Navigation principale"
        >
          <a
            href="#accueil"
            className="brand-mark"
            aria-label="CAP CGE, accueil"
          >
            <SquaresFour weight="fill" size={26} />
          </a>
          <nav>
            {[
              ...sections,
              ...(user?.role === "admin"
                ? [{ id: "admin", title: "Administration", icon: GearSix }]
                : []),
            ].map((s) => (
              <a
                key={s.id}
                href={"#" + s.id}
                title={s.title}
                aria-label={s.title}
                aria-current={page === s.id ? "page" : undefined}
                className={page === s.id ? "selected" : ""}
              >
                <s.icon size={23} />
                <span>{s.title}</span>
              </a>
            ))}
          </nav>
          <a className="side-login" href="#connexion" aria-label="Mon compte">
            <SignIn size={23} />
            <span>Mon compte</span>
          </a>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMenu(!menu)}
              aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menu}
            >
              {menu ? <X /> : <List />}
            </button>
            <a href="#accueil" className="wordmark">
              CAP <b>CGE</b>
            </a>
            <nav aria-label="Rubriques">
              <a href="#accueil" className={page === "accueil" ? "active" : ""}>
                Mon espace
              </a>
              <a href="#cours" className={page === "cours" ? "active" : ""}>
                Les cours
              </a>
            </nav>
            <label className="top-search">
              <MagnifyingGlass size={16} />
              <input
                aria-label="Rechercher un cours"
                placeholder="Rechercher un coursâ€¦"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (page !== "cours") location.hash = "cours";
                }}
              />
              <kbd>/</kbd>
            </label>
            <div className="top-tools">
              <button
                className="theme-toggle"
                onClick={() => setDark(!dark)}
                aria-label={
                  dark ? "Activer le thÃ¨me clair" : "Activer le thÃ¨me sombre"
                }
                aria-pressed={dark}
              >
                <Sun size={15} />
                <span>Clair</span>
                <Moon size={15} />
              </button>
              <button
                className="icon-button"
                aria-label="Informations du site"
                onClick={() =>
                  setNotice(
                    "La nouvelle plateforme est en prÃ©paration. La connexion sâ€™ouvrira aprÃ¨s raccordement des services.",
                  )
                }
              >
                <Bell size={20} />
              </button>
              <a href="#connexion" className="button primary small">
                {user ? "Mon compte" : "Se connecter"}
                <ArrowUpRight size={14} />
              </a>
            </div>
          </header>
          <main id="main" tabIndex={-1}>
            {page === "accueil" && (
              <>
                <section className="welcome-row">
                  <div className="greeting">
                    <p className="eyebrow">TON ESPACE DE TRAVAIL Â· BTS</p>
                    <h1>
                      {user
                        ? "Bonjour, " + user.name.split(" ")[0] + "."
                        : "Bonjour."}
                      <br />
                      Quâ€™allez-vous
                      <br className="desktop-break" /> apprendre aujourdâ€™hui ?
                    </h1>
                    <p>
                      Un cours, un peu de pratique.
                      <br />
                      Et un pas de plus vers le BTS.
                    </p>
                    <a className="text-link" href="#cours">
                      Trouver mon cours <ArrowRight size={16} />
                    </a>
                  </div>
                  <a
                    href="#cours"
                    className="quick-add"
                    aria-label="Choisir un cours"
                  >
                    <BookOpen size={24} weight="duotone" />
                    <span>Choisir une sÃ©ance</span>
                    <span className="plus">+</span>
                  </a>
                  <div className="feature-cards">
                    {features.map((f, i) => (
                      <a
                        href={"#" + f.to}
                        key={f.title}
                        className="feature-card"
                      >
                        <span
                          className={"reference-art art-" + i}
                          aria-hidden="true"
                        />
                        <h2>{f.title}</h2>
                        <p>{f.text}</p>
                      </a>
                    ))}
                  </div>
                </section>
                <div className="dashboard-grid">
                  <section className="card notices">
                    <div className="card-head">
                      <h2>Ã€ portÃ©e de main</h2>
                      <BookmarkSimple size={15} />
                    </div>
                    <a className="floating-note" href="#cours">
                      <span className="pill mint">POUR COMMENCER</span>
                      <h3>Les bases de la CGE</h3>
                      <p>Comprendre lâ€™Ã©preuve et trouver sa mÃ©thode.</p>
                      <span className="note-meta">
                        SÃ©ance 01 <ArrowUpRight size={16} />
                      </span>
                    </a>
                    <a
                      href="#cours"
                      onClick={() => setFilter("favoris")}
                      className="small-note"
                    >
                      <BookmarkSimple size={18} />
                      <div>
                        <h3>Mes cours enregistrÃ©s</h3>
                        <p>
                          {saved.length
                            ? saved.length + " cours Ã  retrouver"
                            : "Un clic sur le marque-page suffit."}
                        </p>
                      </div>
                      <ArrowRight size={15} />
                    </a>
                  </section>
                  <section className="card assignment">
                    <div className="card-head">
                      <h2>Ma prochaine sÃ©ance</h2>
                      <span className="muted">Ã€ mon rythme</span>
                    </div>
                    <div className="tags">
                      <span>MÃ©thode</span>
                      <span>Analyse de texte</span>
                    </div>
                    <h3>
                      Lire un texte,
                      <br />
                      repÃ©rer ce qui compte.
                    </h3>
                    <p>La mÃ©thode QQOQCCP, Ã©tape par Ã©tape.</p>
                    <div className="assignment-meta">
                      <span className="pill mint">SÃ©ance 15</span>
                      <span>
                        Texte littÃ©raire <BookOpen size={14} />
                      </span>
                    </div>
                    <button
                      className="button lavender full"
                      onClick={() => openCourse("seance-15")}
                    >
                      <span className="tiny-plus">+</span>
                      {user
                        ? "Ouvrir la sÃ©ance"
                        : "Me connecter pour commencer"}
                    </button>
                  </section>
                  <section className="card method-card">
                    <div className="card-head">
                      <h2>Le fil de la mÃ©thode</h2>
                      <Notebook size={18} />
                    </div>
                    <div className="step-days">
                      <span>01</span>
                      <span>02</span>
                      <span className="day-active">03</span>
                      <span>04</span>
                      <span>05</span>
                    </div>
                    {[
                      {
                        n: "1",
                        title: "Comprendre",
                        text: "Lire la question et observer le document.",
                      },
                      {
                        n: "2",
                        title: "Expliquer",
                        text: "Relier un indice Ã  ce quâ€™il signifie.",
                      },
                      {
                        n: "3",
                        title: "RÃ©diger",
                        text: "Construire une rÃ©ponse claire.",
                      },
                    ].map((s) => (
                      <div className="method-step" key={s.n}>
                        <span>{s.n}</span>
                        <div>
                          <h3>{s.title}</h3>
                          <p>{s.text}</p>
                        </div>
                      </div>
                    ))}
                  </section>
                  <section className="card today">
                    <div className="card-head">
                      <h2>Mes cours</h2>
                      <a href="#cours">
                        Tout voir <ArrowUpRight size={15} />
                      </a>
                    </div>
                    {[courses[0], courses[14], courses[35]].map((c) => (
                      <div className="course-row" key={c.id}>
                        <div>
                          <span className="eyebrow">
                            SÃ‰ANCE {String(c.number).padStart(2, "0")}
                          </span>
                          <h3>{c.title}</h3>
                        </div>
                        <div className="row-duration">
                          <Clock size={14} />
                          {Math.round(c.duration / 60)} min
                        </div>
                        <button
                          className="row-open"
                          onClick={() => openCourse(c.id)}
                          aria-label={"Ouvrir " + c.title}
                        >
                          <ArrowUpRight size={18} />
                        </button>
                      </div>
                    ))}
                  </section>
                  <section className="club-card">
                    <Gift size={55} weight="duotone" />
                    <h2>
                      Une pause,
                      <br />
                      un dÃ©fi ?
                    </h2>
                    <p>
                      Un club pour avancer.
                      <br />
                      Le jeu reste votre choix.
                    </p>
                    <a className="button ink" href="#club">
                      DÃ©couvrir le club <ArrowRight size={14} />
                    </a>
                  </section>
                  <div className="last-column">
                    <div className="stat-pair">
                      <a href="#cours" className="card stat">
                        <span className="stat-circle mint-circle">44</span>
                        <div>
                          <h3>LES SÃ‰ANCES</h3>
                          <p>Votre bibliothÃ¨que</p>
                        </div>
                      </a>
                      <a
                        href="#cours"
                        className="card stat"
                        onClick={() => setFilter("methode")}
                      >
                        <span className="stat-circle rose-circle">31</span>
                        <div>
                          <h3>LA MÃ‰THODE</h3>
                          <p>Les gestes du BTS</p>
                        </div>
                      </a>
                    </div>
                    <section className="card board">
                      <div className="card-head">
                        <h2>Mon espace, partout</h2>
                        <ShieldCheck size={18} />
                      </div>
                      <p>
                        Retrouvez vos cours et votre progression sur vos
                        appareils.
                      </p>
                      <a className="button lavender small" href="#connexion">
                        {user ? "Mon compte" : "Connexion par courriel"}{" "}
                        <ArrowRight size={14} />
                      </a>
                    </section>
                  </div>
                </div>
              </>
            )}
            {page === "cours" && (
              <>
                <div className="page-title">
                  <p className="eyebrow">LA BIBLIOTHÃˆQUE CAP CGE</p>
                  <h1>Un cours pour chaque Ã©tape.</h1>
                  <p>
                    Comprendre la mÃ©thode, sâ€™entraÃ®ner et construire sa
                    culture.
                  </p>
                </div>
                <div className="catalog-tools">
                  <div
                    className="filter-tabs"
                    role="group"
                    aria-label="Filtrer les cours"
                  >
                    {[
                      ["tous", "Tous les cours"],
                      ["methode", "La mÃ©thode"],
                      ["theme", "Le vrai et le faux"],
                      ["favoris", "Mes favoris"],
                    ].map(([key, title]) => (
                      <button
                        key={key}
                        aria-pressed={filter === key}
                        onClick={() => setFilter(key)}
                      >
                        {title}
                      </button>
                    ))}
                  </div>
                  <label className="search-field">
                    <MagnifyingGlass />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Un mot dans le titreâ€¦"
                      aria-label="Filtrer par titre"
                    />
                  </label>
                </div>
                <p className="muted" role="status">
                  {filtered.length} sÃ©ance{filtered.length !== 1 ? "s" : ""}
                </p>
                <div className="catalog-grid">
                  {filtered.map((c) => (
                    <article className="card catalog-course" key={c.id}>
                      <div className="catalog-cover">
                        <BookOpen weight="duotone" size={58} />
                        <span>{String(c.number).padStart(2, "0")}</span>
                        <button
                          aria-label={
                            (saved.includes(c.number)
                              ? "Retirer des favoris : "
                              : "Enregistrer : ") + c.title
                          }
                          aria-pressed={saved.includes(c.number)}
                          onClick={() => bookmark(c.number)}
                        >
                          <BookmarkSimple
                            size={22}
                            weight={
                              saved.includes(c.number) ? "fill" : "regular"
                            }
                          />
                        </button>
                      </div>
                      <p className="eyebrow">
                        {c.number <= 31 ? "LA MÃ‰THODE" : "LE VRAI ET LE FAUX"}{" "}
                        Â· SÃ‰ANCE {c.number}
                      </p>
                      <h2>{c.title}</h2>
                      <p>
                        {c.chapters} passages Â· {Math.round(c.duration / 60)}{" "}
                        min
                      </p>
                      <button
                        className="button lavender"
                        onClick={() => openCourse(c.id)}
                      >
                        Ouvrir le cours
                        <ArrowRight size={17} />
                      </button>
                    </article>
                  ))}
                </div>
                {!filtered.length && (
                  <div className="empty card">
                    <BookmarkSimple size={38} />
                    <h2>Aucun cours ici pour le moment.</h2>
                    <p>Essayez un autre mot ou enregistrez une sÃ©ance.</p>
                    <button
                      className="button primary"
                      onClick={() => {
                        setFilter("tous");
                        setSearch("");
                      }}
                    >
                      Voir tous les cours
                    </button>
                  </div>
                )}
              </>
            )}
            {(page === "connexion" || page === "compte") && (
              <Login
                user={user}
                onSigned={(u) => {
                  setUser(u);
                  location.hash = "accueil";
                }}
                onOut={() => {
                  setUser(null);
                  location.hash = "accueil";
                }}
              />
            )}
            {page === "progression" && (
              <div className="card empty">
                <ChartLine size={48} weight="duotone" />
                <h1>Chaque pas compte.</h1>
                <p>
                  {user
                    ? "Votre progression est enregistrÃ©e pendant les sÃ©ances. Retrouvez-la dans votre atelier."
                    : "Connectez-vous pour retrouver les cours commencÃ©s et votre progression sur vos appareils."}
                </p>
                <a
                  className="button primary"
                  href={user ? "#atelier/accueil" : "#connexion"}
                >
                  {user ? "Ouvrir mon suivi" : "Me connecter"}
                  <ArrowRight />
                </a>
              </div>
            )}
            {page === "club" && (
              <div className="club-intro card">
                <Gift size={70} weight="duotone" />
                <p className="eyebrow">LE CLUB CAP CGE</p>
                <h1>Apprendre. Essayer. Avancer.</h1>
                <p>
                  Avec un personnage, sans personnage, ou sans jouer : vos cours
                  restent accessibles. Vos rÃ©ussites peuvent rapporter des
                  points et des crÃ©dits pÃ©dagogiques.
                </p>
                <div className="club-options">
                  <div>
                    <Users size={30} />
                    <h2>Un personnage Ã  choisir</h2>
                    <p>18 figurines et leurs accessoires.</p>
                  </div>
                  <div>
                    <ChartLine size={30} />
                    <h2>Des dÃ©fis Ã  votre rythme</h2>
                    <p>Un classement facultatif.</p>
                  </div>
                  <div>
                    <Gift size={30} />
                    <h2>Une rÃ©serve Ã  conserver</h2>
                    <p>Vos points et vos crÃ©dits restent distincts.</p>
                  </div>
                </div>
                <a
                  className="button primary"
                  href={user ? "#atelier/accueil" : "#connexion"}
                >
                  {user ? "Ouvrir mon club" : "Me connecter pour dÃ©couvrir"}
                  <ArrowRight />
                </a>
              </div>
            )}
            {page.startsWith("atelier/") &&
              (user ? (
                <section className="lesson-frame">
                  <a href="#cours" className="text-link">
                    Revenir aux cours
                  </a>
                  <iframe
                    title="Atelier CAP CGE : cours et exercices"
                    src={"/atelier#" + page.slice(8)}
                    allowFullScreen
                  />
                </section>
              ) : (
                <Login user={null} onSigned={setUser} onOut={() => {}} />
              ))}
            {page === "admin" &&
              (user?.role === "admin" ? (
                <Admin />
              ) : (
                <div className="card empty">
                  <ShieldCheck size={48} />
                  <h1>Espace dâ€™administration</h1>
                  <p>
                    Connectez-vous avec votre compte administrateur pour piloter
                    le site.
                  </p>
                  <a className="button primary" href="#connexion">
                    Me connecter
                  </a>
                </div>
              ))}
            {["legal", "confidentialite", "accessibilite", "sources"].includes(
              page,
            ) && <Legal page={page} />}
            {![
              "accueil",
              "cours",
              "connexion",
              "compte",
              "progression",
              "club",
              "admin",
              "legal",
              "confidentialite",
              "accessibilite",
              "sources",
            ].includes(page) &&
              !page.startsWith("atelier/") && (
                <div className="card empty">
                  <h1>Cette page nâ€™existe pas.</h1>
                  <a className="button primary" href="#accueil">
                    Revenir Ã  mon espace
                  </a>
                </div>
              )}
          </main>
          <footer>
            <span>CAP CGE Â· Culture gÃ©nÃ©rale et expression</span>
            <nav aria-label="Informations">
              {[
                ["legal", "Mentions lÃ©gales"],
                ["confidentialite", "ConfidentialitÃ©"],
                ["accessibilite", "AccessibilitÃ©"],
                ["sources", "Sources"],
              ].map(([id, t]) => (
                <a href={"#" + id} key={id}>
                  {t}
                </a>
              ))}
            </nav>
          </footer>
        </div>
      </div>
      {notice && (
        <div className="toast" role="status">
          <p>{notice}</p>
          <button
            className="icon-button"
            onClick={() => setNotice("")}
            aria-label="Fermer le message"
          >
            <X />
          </button>
        </div>
      )}
    </>
  );
}
function Login({
  user,
  onSigned,
  onOut,
}: {
  user: User | null;
  onSigned: (u: User) => void;
  onOut: () => void;
}) {
  const [email, setEmail] = useState(""),
    [otp, setOtp] = useState(""),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (!sent) {
        await api("auth/email-otp/send-verification-otp", {
          email,
          type: "sign-in",
        });
        setSent(true);
        setCooldown(60);
      } else {
        await api("auth/sign-in/email-otp", { email, otp });
        onSigned(await api("me"));
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="login-wrap">
      <div className="login-art">
        <BookOpen size={105} weight="duotone" />
        <p className="eyebrow">CAP CGE Â· BTS</p>
        <h1>
          Votre prochain pas
          <br />
          commence ici.
        </h1>
        <p>
          Les cours et la mÃ©thode,
          <br />
          Ã  retrouver Ã  votre rythme.
        </p>
      </div>
      <div className="card login-card">
        {user ? (
          <>
            <ShieldCheck size={36} />
            <h2>{user.name}</h2>
            <p>Votre session est ouverte.</p>
            <a className="button lavender" href="#cours">
              Retrouver mes cours
              <ArrowRight />
            </a>
            {user.role === "admin" && (
              <a className="button primary" href="#admin">
                Administration
                <GearSix />
              </a>
            )}
            <button
              className="button quiet"
              onClick={async () => {
                try {
                  await api("auth/sign-out", {});
                  onOut();
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              Me dÃ©connecter
              <SignOut />
            </button>
            {error && <p role="alert">{error}</p>}
          </>
        ) : (
          <>
            <EnvelopeSimple size={35} weight="duotone" />
            <h2>
              {sent
                ? "Consultez votre messagerie."
                : "Bienvenue dans votre espace."}
            </h2>
            <p>
              {sent
                ? "Saisissez le code Ã  usage unique envoyÃ© Ã  " + email + "."
                : "Votre adresse de courriel suffit. Vous recevrez un code de connexion."}
            </p>
            <form onSubmit={submit}>
              <label htmlFor="email">Adresse de courriel</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                readOnly={sent}
                onChange={(e) => setEmail(e.target.value)}
              />
              {sent && (
                <>
                  <label htmlFor="otp">Code reÃ§u par courriel</label>
                  <input
                    id="otp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    autoFocus
                  />
                </>
              )}
              {error && (
                <p className="form-error" role="alert">
                  <WarningCircle size={18} />
                  {error}
                </p>
              )}
              <button className="button primary full" disabled={busy}>
                {busy
                  ? "Un instantâ€¦"
                  : sent
                    ? "Ouvrir mon espace"
                    : "Recevoir mon code"}
                <ArrowRight size={17} />
              </button>
            </form>
            {sent && (
              <button
                className="text-link"
                disabled={cooldown > 0 || busy}
                onClick={() => {
                  setSent(false);
                  setOtp("");
                }}
              >
                {cooldown
                  ? "Nouveau code dans " + cooldown + " s"
                  : "Changer dâ€™adresse ou demander un nouveau code"}
              </button>
            )}
            <p className="login-privacy">
              <ShieldCheck size={16} />
              Le code expire et ne sert quâ€™une fois.
            </p>
            <a className="text-link" href="#confidentialite">
              Comment sont utilisÃ©es mes donnÃ©es ?
            </a>
          </>
        )}
      </div>
    </section>
  );
}
function Admin() {
  const [data, setData] = useState<any>(null),
    [accounts, setAccounts] = useState<any[]>([]),
    [tab, setTab] = useState("vue"),
    [error, setError] = useState("");
  async function load() {
    try {
      setData(await api("admin/overview"));
      setAccounts(await api("admin/accounts"));
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  return (
    <>
      <div className="page-title">
        <p className="eyebrow">ADMINISTRATION CAP CGE</p>
        <h1>Tout suivre. Garder la main.</h1>
        <p>Le site, les comptes et les points Ã  traiter.</p>
      </div>
      <div className="admin-tabs filter-tabs">
        {[
          ["vue", "Vue dâ€™ensemble"],
          ["comptes", "Comptes"],
          ["entreprise", "Entreprise"],
          ["agents", "Agents"],
          ["journal", "Journal"],
        ].map(([k, t]) => (
          <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
            {t}
          </button>
        ))}
        <button onClick={load} aria-label="Actualiser">
          <ArrowClockwise />
        </button>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {tab === "vue" && (
        <div className="admin-grid">
          <section className="card">
            <Users size={32} />
            <h2>{data?.counts.accounts ?? "â€”"}</h2>
            <p>Comptes enregistrÃ©s</p>
          </section>
          <section className="card">
            <BookOpen size={32} />
            <h2>44</h2>
            <p>SÃ©ances au catalogue</p>
          </section>
          <section className="card">
            <ShieldCheck size={32} />
            <h2>{data?.counts.active ?? "â€”"}</h2>
            <p>Comptes actifs</p>
          </section>
          <section className="card">
            <Database size={32} />
            <h2>Services</h2>
            {Object.entries(data?.integrations || {}).map(([k, v]) => (
              <p key={k}>
                <span className={"service-dot " + (v ? "ok" : "")} />
                {k} Â· {v ? "RaccordÃ©" : "Ã€ raccorder"}
              </p>
            ))}
          </section>
        </div>
      )}
      {tab === "comptes" && (
        <div className="card table-scroll">
          <table>
            <caption>AccÃ¨s Ã  la plateforme</caption>
            <thead>
              <tr>
                <th>Compte</th>
                <th>RÃ´le</th>
                <th>Ã‰tat</th>
                <th>AccÃ¨s</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>{a.display_name}</td>
                  <td>{a.role === "admin" ? "Administrateur" : "Ã‰tudiant"}</td>
                  <td>{a.active ? "Actif" : "Suspendu"}</td>
                  <td>
                    {a.role !== "admin" && (
                      <button
                        className="button lavender small"
                        onClick={async () => {
                          try {
                            await api("admin/accounts", {
                              id: a.id,
                              active: !a.active,
                            });
                            load();
                          } catch (e) {
                            setError((e as Error).message);
                          }
                        }}
                      >
                        {a.active ? "Suspendre" : "RÃ©activer"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {tab === "entreprise" && <BusinessManager />}
      {tab === "agents" && <AgentManager />}
      {tab === "journal" && (
        <section className="card">
          <h2>DerniÃ¨res actions administratives</h2>
          {data?.audit.length ? (
            data.audit.map((a: any, i: number) => (
              <p key={i}>
                {new Date(a.created_at).toLocaleString("fr-FR")} Â· {a.action}
              </p>
            ))
          ) : (
            <p>Aucune action enregistrÃ©e.</p>
          )}
        </section>
      )}
    </>
  );
}

function BusinessManager() {
  const [tasks, setTasks] = useState<any[]>([]),
    [title, setTitle] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const load = () =>
    api("admin/tasks")
      .then(setTasks)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  async function save(body: unknown) {
    if (busy) return;
    setBusy(true);
    try {
      await api("admin/tasks", body);
      setTitle("");
      await load();
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card">
      <h2>Mon activité</h2>
      <p>
        Une liste de suivi pour les cours, les retours et la préparation de
        l’entreprise.
      </p>
      <form
        className="admin-form"
        onSubmit={(e) => {
          e.preventDefault();
          save({ title });
        }}
      >
        <label htmlFor="task-title">Une tâche à suivre</label>
        <input
          id="task-title"
          maxLength={200}
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button className="button primary" disabled={busy}>
          Ajouter au suivi
        </button>
      </form>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <ul className="admin-task-list">
        {tasks.map((t) => (
          <li key={t.id}>
            <label>
              <input
                type="checkbox"
                checked={t.completed}
                disabled={busy}
                onChange={() => save({ id: t.id, completed: !t.completed })}
              />
              <span>{t.title}</span>
            </label>
          </li>
        ))}
      </ul>
      {!tasks.length && <p>Aucune tâche enregistrée.</p>}
      <p className="muted">
        Aucun service de paiement n’est raccordé. Les crédits pédagogiques du
        club ne constituent pas des euros.
      </p>
    </section>
  );
}
function AgentManager() {
  const [agents, setAgents] = useState<any[]>([]),
    [name, setName] = useState(""),
    [token, setToken] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const load = () =>
    api("admin/agents")
      .then(setAgents)
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  async function change(body: unknown) {
    if (busy) return;
    setBusy(true);
    setToken("");
    try {
      const result = await api("admin/agents", body);
      if (result.token) setToken(result.token);
      setName("");
      await load();
      setError("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="card">
      <Robot size={38} />
      <h2>Mes agents</h2>
      <p>
        Chaque accès est limité à la lecture des chiffres globaux, sans données
        personnelles. Il expire après 30 jours et peut être coupé ici. Il ne
        permet ni publication, ni modification des comptes.
      </p>
      <form
        className="admin-form"
        onSubmit={(e) => {
          e.preventDefault();
          change({ name });
        }}
      >
        <label htmlFor="agent-name">Nom de l’agent</label>
        <input
          id="agent-name"
          maxLength={60}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="button primary" disabled={busy}>
          Créer un accès de lecture
        </button>
      </form>
      {token && (
        <div className="agent-secret">
          <label htmlFor="agent-token">
            Clé affichée une seule fois : à remettre uniquement à votre agent
          </label>
          <input id="agent-token" readOnly value={token} />
          <button className="button lavender" onClick={() => setToken("")}>
            Masquer la clé
          </button>
          <p>
            Adresse de lecture : {location.origin}/api/v1/overview.
            Authentification par en-tête Authorization: Bearer.
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <ul className="admin-task-list">
        {agents.map((a) => (
          <li key={a.id}>
            <strong>{a.name}</strong> · {a.active ? "Actif" : "Révoqué"} ·
            Expiration le {new Date(a.expires_at).toLocaleDateString("fr-FR")}
            {a.active && (
              <button
                className="button lavender small"
                disabled={busy}
                onClick={() => change({ id: a.id })}
              >
                Couper l’accès
              </button>
            )}
          </li>
        ))}
      </ul>
      {!agents.length && <p>Aucun accès agent créé.</p>}
    </section>
  );
}
function Legal({ page }: { page: string }) {
  const [info, setInfo] = useState<any>(null);
  useEffect(() => {
    api("legal")
      .then(setInfo)
      .catch(() => {});
  }, []);
  return (
    <article className="card legal-page">
      {page === "legal" ? (
        <>
          <p className="eyebrow">INFORMATIONS DU SITE</p>
          <h1>Mentions lÃ©gales</h1>
          <h2>Ã‰diteur</h2>
          <p>
            {info?.publisher ||
              "IdentitÃ© de lâ€™Ã©diteur Ã  renseigner avant ouverture commerciale."}
          </p>
          <p>{info?.address || "Adresse professionnelle Ã  renseigner."}</p>
          <p>
            {info?.registration ||
              "Immatriculation et informations de lâ€™entreprise Ã  complÃ©ter."}
          </p>
          <p>
            {info?.email ? (
              <a href={"mailto:" + info.email}>{info.email}</a>
            ) : (
              "Contact de publication Ã  renseigner."
            )}
          </p>
          <h2>HÃ©bergement</h2>
          <p>
            La nouvelle plateforme est prÃ©parÃ©e pour Vercel ; les comptes et
            donnÃ©es pour Neon. Les vidÃ©os existantes restent dans un stockage
            privÃ© Cloudflare R2.
          </p>
          <h2>Contenus et droits</h2>
          <p>
            Les cours, textes, images et documents conservent leurs attributions
            et conditions dâ€™utilisation. Leur accÃ¨s ne constitue pas une
            autorisation de reproduction ou de redistribution.
          </p>
          <p>
            Les conditions commerciales et le droit de rÃ©tractation devront
            Ãªtre prÃ©cisÃ©s avant toute vente. Aucun paiement nâ€™est proposÃ©
            dans cette version.
          </p>
        </>
      ) : page === "confidentialite" ? (
        <>
          <p className="eyebrow">VOS DONNÃ‰ES</p>
          <h1>ConfidentialitÃ©</h1>
          <p>
            Le compte sert Ã  ouvrir lâ€™espace de formation et Ã  retrouver la
            progression. La connexion utilise un code Ã  usage unique reÃ§u par
            courriel. Les donnÃ©es pÃ©dagogiques comprennent les rÃ©ponses, les
            aides utilisÃ©es, la progression et, si vous choisissez de jouer,
            les points et crÃ©dits.
          </p>
          <h2>Choisir ses usages</h2>
          <p>
            Le jeu et les classements restent facultatifs. Les retours de bÃªta
            sont sÃ©parÃ©s du travail pÃ©dagogique. Aucun outil publicitaire ou
            mesure dâ€™audience facultative nâ€™est chargÃ© par cette nouvelle
            interface.
          </p>
          <h2>Stockage et accÃ¨s</h2>
          <p>
            Les accÃ¨s aux cours sont vÃ©rifiÃ©s cÃ´tÃ© serveur. Les paramÃ¨tres
            de rÃ©gion, les durÃ©es de conservation, la base lÃ©gale et les
            modalitÃ©s dâ€™exercice des droits doivent Ãªtre renseignÃ©s par le
            responsable du traitement avant lâ€™ouverture aux Ã©lÃ¨ves.
          </p>
          <p>
            Les favoris sont conservÃ©s dans le navigateur. Les cookies de
            connexion servent au fonctionnement du compte.
          </p>
          <h2>Assistant et services externes</h2>
          <p>
            Aucune nouvelle transmission Ã  un service dâ€™IA nâ€™est
            dÃ©clenchÃ©e par lâ€™ouverture de ce site. Toute future activation
            doit prÃ©ciser le fournisseur et les donnÃ©es envoyÃ©es.
          </p>
          <a
            href="https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles"
            target="_blank"
            rel="noreferrer"
          >
            Les droits expliquÃ©s par la CNIL
            <ArrowUpRight />
          </a>
        </>
      ) : page === "accessibilite" ? (
        <>
          <p className="eyebrow">UTILISER CAP CGE</p>
          <h1>AccessibilitÃ©</h1>
          <p>
            Lâ€™interface prÃ©voit navigation au clavier, libellÃ©s accessibles,
            zoom et adaptation aux petits Ã©crans. Les animations respectent les
            prÃ©fÃ©rences de rÃ©duction des mouvements.
          </p>
          <p>
            Le niveau de conformitÃ© nâ€™est pas Ã©valuÃ© : aucun audit
            rÃ©glementaire complet nâ€™a Ã©tÃ© rÃ©alisÃ©. Cette page ne
            constitue pas une dÃ©claration de conformitÃ© RGAA.
          </p>
          <a
            href="https://accessibilite.numerique.gouv.fr/"
            target="_blank"
            rel="noreferrer"
          >
            RÃ©fÃ©rentiel officiel dâ€™accessibilitÃ©
            <ArrowUpRight />
          </a>
        </>
      ) : (
        <>
          <p className="eyebrow">CONCEPTION ET RÃ‰FÃ‰RENCES</p>
          <h1>Les sources du projet</h1>
          <p>
            La direction visuelle reprend lâ€™image de rÃ©fÃ©rence fournie par
            Christian : fond lavande, navigation latÃ©rale violette, cartes
            blanches et typographie gÃ©omÃ©trique. Lâ€™identitÃ© de la police
            originale et les droits des illustrations de cette capture ne sont
            pas Ã©tablis. Cette version utilise Manrope et les icÃ´nes Phosphor,
            distribuÃ©es sous licences libres.
          </p>
          {[
            ["Vercel Â· hÃ©bergement et versions", "https://vercel.com/docs"],
            ["Neon Â· base de donnÃ©es et connexion", "https://neon.com/docs"],
            [
              "GitHub Â· collaboration et historique",
              "https://docs.github.com",
            ],
            ["CNIL Â· protection des donnÃ©es", "https://www.cnil.fr"],
            ["W3C Â· accessibilitÃ©", "https://www.w3.org/WAI/"],
            ["Phosphor Â· icÃ´nes", "https://phosphoricons.com/"],
            ["Manrope Â· typographie", "https://github.com/sharanda/manrope"],
          ].map(([t, u]) => (
            <p key={u}>
              <a href={u} target="_blank" rel="noreferrer">
                {t}
                <ArrowUpRight size={15} />
              </a>
            </p>
          ))}
          <p>
            La bibliographie dÃ©taillÃ©e est conservÃ©e dans la documentation du
            dÃ©pÃ´t.
          </p>
        </>
      )}
    </article>
  );
}
