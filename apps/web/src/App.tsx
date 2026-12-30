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
      title: "Passer à la pratique",
      text: "Essayer, puis comprendre.",
      icon: PencilLine,
      to: "cours",
    },
    {
      title: "Avancer à son rythme",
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
                placeholder="Rechercher un cours…"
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
                  dark ? "Activer le thème clair" : "Activer le thème sombre"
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
                    "Retrouvez vos cours dans « Mes cours » et enregistrez vos favoris pour les retrouver facilement.",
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
                    <p className="eyebrow">TON ESPACE DE TRAVAIL · BTS</p>
                    <h1>
                      {user
                        ? "Bonjour, " + user.name.split(" ")[0] + "."
                        : "Bonjour."}
                      <br />
                      Qu’allez-vous
                      <br className="desktop-break" /> apprendre aujourd’hui ?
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
                    <span>Choisir une séance</span>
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
                      <h2>À portée de main</h2>
                      <BookmarkSimple size={15} />
                    </div>
                    <a className="floating-note" href="#cours">
                      <span className="pill mint">POUR COMMENCER</span>
                      <h3>Les bases de la CGE</h3>
                      <p>Comprendre l’épreuve et trouver sa méthode.</p>
                      <span className="note-meta">
                        Séance 01 <ArrowUpRight size={16} />
                      </span>
                    </a>
                    <a
                      href="#cours"
                      onClick={() => setFilter("favoris")}
                      className="small-note"
                    >
                      <BookmarkSimple size={18} />
                      <div>
                        <h3>Mes cours enregistrés</h3>
                        <p>
                          {saved.length
                            ? saved.length + " cours à retrouver"
                            : "Un clic sur le marque-page suffit."}
                        </p>
                      </div>
                      <ArrowRight size={15} />
                    </a>
                  </section>
                  <section className="card assignment">
                    <div className="card-head">
                      <h2>Ma prochaine séance</h2>
                      <span className="muted">À mon rythme</span>
                    </div>
                    <div className="tags">
                      <span>Méthode</span>
                      <span>Analyse de texte</span>
                    </div>
                    <h3>
                      Lire un texte,
                      <br />
                      repérer ce qui compte.
                    </h3>
                    <p>La méthode QQOQCCP, étape par étape.</p>
                    <div className="assignment-meta">
                      <span className="pill mint">Séance 15</span>
                      <span>
                        Texte littéraire <BookOpen size={14} />
                      </span>
                    </div>
                    <button
                      className="button lavender full"
                      onClick={() => openCourse("seance-15")}
                    >
                      <span className="tiny-plus">+</span>
                      {user
                        ? "Ouvrir la séance"
                        : "Me connecter pour commencer"}
                    </button>
                  </section>
                  <section className="card method-card">
                    <div className="card-head">
                      <h2>Le fil de la méthode</h2>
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
                        text: "Relier un indice à ce qu’il signifie.",
                      },
                      {
                        n: "3",
                        title: "Rédiger",
                        text: "Construire une réponse claire.",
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
                            SÉANCE {String(c.number).padStart(2, "0")}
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
                      un défi ?
                    </h2>
                    <p>
                      Un club pour avancer.
                      <br />
                      Le jeu reste votre choix.
                    </p>
                    <a className="button ink" href="#club">
                      Découvrir le club <ArrowRight size={14} />
                    </a>
                  </section>
                  <div className="last-column">
                    <div className="stat-pair">
                      <a href="#cours" className="card stat">
                        <span className="stat-circle mint-circle">44</span>
                        <div>
                          <h3>LES SÉANCES</h3>
                          <p>Votre bibliothèque</p>
                        </div>
                      </a>
                      <a
                        href="#cours"
                        className="card stat"
                        onClick={() => setFilter("methode")}
                      >
                        <span className="stat-circle rose-circle">31</span>
                        <div>
                          <h3>LA MÉTHODE</h3>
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
                  <p className="eyebrow">LA BIBLIOTHÈQUE CAP CGE</p>
                  <h1>Un cours pour chaque étape.</h1>
                  <p>
                    Comprendre la méthode, s’entraîner et construire sa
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
                      ["methode", "La méthode"],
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
                      placeholder="Un mot dans le titre…"
                      aria-label="Filtrer par titre"
                    />
                  </label>
                </div>
                <p className="muted" role="status">
                  {filtered.length} séance{filtered.length !== 1 ? "s" : ""}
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
                        {c.number <= 31 ? "LA MÉTHODE" : "LE VRAI ET LE FAUX"}{" "}
                        · SÉANCE {c.number}
                      </p>
                      <h2>{c.title}</h2>
                      <p>
                        {c.chapters} passages · {Math.round(c.duration / 60)}{" "}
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
                    <p>Essayez un autre mot ou enregistrez une séance.</p>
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
                    ? "Votre progression est enregistrée pendant les séances. Retrouvez-la dans votre atelier."
                    : "Connectez-vous pour retrouver les cours commencés et votre progression sur vos appareils."}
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
                  restent accessibles. Vos réussites peuvent rapporter des
                  points et des crédits pédagogiques.
                </p>
                <div className="club-options">
                  <div>
                    <Users size={30} />
                    <h2>Un personnage à choisir</h2>
                    <p>18 figurines et leurs accessoires.</p>
                  </div>
                  <div>
                    <ChartLine size={30} />
                    <h2>Des défis à votre rythme</h2>
                    <p>Un classement facultatif.</p>
                  </div>
                  <div>
                    <Gift size={30} />
                    <h2>Une réserve à conserver</h2>
                    <p>Vos points et vos crédits restent distincts.</p>
                  </div>
                </div>
                <a
                  className="button primary"
                  href={user ? "#atelier/accueil" : "#connexion"}
                >
                  {user ? "Ouvrir mon club" : "Me connecter pour découvrir"}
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
                  <h1>Espace d’administration</h1>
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
                  <h1>Cette page n’existe pas.</h1>
                  <a className="button primary" href="#accueil">
                    Revenir à mon espace
                  </a>
                </div>
              )}
          </main>
          <footer>
            <span>CAP CGE · Culture générale et expression</span>
            <nav aria-label="Informations">
              {[
                ["legal", "Mentions légales"],
                ["confidentialite", "Confidentialité"],
                ["accessibilite", "Accessibilité"],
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
        <p className="eyebrow">CAP CGE · BTS</p>
        <h1>
          Votre prochain pas
          <br />
          commence ici.
        </h1>
        <p>
          Les cours et la méthode,
          <br />
          à retrouver à votre rythme.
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
              Me déconnecter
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
                ? "Saisissez le code à usage unique envoyé à " + email + "."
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
                  <label htmlFor="otp">Code reçu par courriel</label>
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
                  ? "Un instant…"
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
                  : "Changer d’adresse ou demander un nouveau code"}
              </button>
            )}
            <p className="login-privacy">
              <ShieldCheck size={16} />
              Le code expire et ne sert qu’une fois.
            </p>
            <a className="text-link" href="#confidentialite">
              Comment sont utilisées mes données ?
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
        <p>Le site, les comptes et les points à traiter.</p>
      </div>
      <div className="admin-tabs filter-tabs">
        {[
          ["vue", "Vue d’ensemble"],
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
            <h2>{data?.counts.accounts ?? "—"}</h2>
            <p>Comptes enregistrés</p>
          </section>
          <section className="card">
            <BookOpen size={32} />
            <h2>44</h2>
            <p>Séances au catalogue</p>
          </section>
          <section className="card">
            <ShieldCheck size={32} />
            <h2>{data?.counts.active ?? "—"}</h2>
            <p>Comptes actifs</p>
          </section>
          <section className="card">
            <Database size={32} />
            <h2>Services</h2>
            {Object.entries(data?.integrations || {}).map(([k, v]) => (
              <p key={k}>
                <span className={"service-dot " + (v ? "ok" : "")} />
                {k} · {v ? "Raccordé" : "À raccorder"}
              </p>
            ))}
          </section>
        </div>
      )}
      {tab === "comptes" && (
        <div className="card table-scroll">
          <table>
            <caption>Accès à la plateforme</caption>
            <thead>
              <tr>
                <th>Compte</th>
                <th>Rôle</th>
                <th>État</th>
                <th>Accès</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>{a.display_name}</td>
                  <td>{a.role === "admin" ? "Administrateur" : "Étudiant"}</td>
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
                        {a.active ? "Suspendre" : "Réactiver"}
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
          <h2>Dernières actions administratives</h2>
          {data?.audit.length ? (
            data.audit.map((a: any, i: number) => (
              <p key={i}>
                {new Date(a.created_at).toLocaleString("fr-FR")} · {a.action}
              </p>
            ))
          ) : (
            <p>Aucune action enregistrée.</p>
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
          <h1>Mentions légales</h1>
          <h2>Éditeur</h2>
          <p>
            {info?.publisher ||
              "Identité de l’éditeur à renseigner avant ouverture commerciale."}
          </p>
          <p>{info?.address || "Adresse professionnelle à renseigner."}</p>
          <p>
            {info?.registration ||
              "Immatriculation et informations de l’entreprise à compléter."}
          </p>
          <p>
            {info?.email ? (
              <a href={"mailto:" + info.email}>{info.email}</a>
            ) : (
              "Contact de publication à renseigner."
            )}
          </p>
          <h2>Hébergement</h2>
          <p>
            La nouvelle plateforme est préparée pour Vercel ; les comptes et
            données pour Neon. Les vidéos existantes restent dans un stockage
            privé Cloudflare R2.
          </p>
          <h2>Contenus et droits</h2>
          <p>
            Les cours, textes, images et documents conservent leurs attributions
            et conditions d’utilisation. Leur accès ne constitue pas une
            autorisation de reproduction ou de redistribution.
          </p>
          <p>
            Les conditions commerciales et le droit de rétractation devront
            être précisés avant toute vente. Aucun paiement n’est proposé
            dans cette version.
          </p>
        </>
      ) : page === "confidentialite" ? (
        <>
          <p className="eyebrow">VOS DONNÉES</p>
          <h1>Confidentialité</h1>
          <p>
            Le compte sert à ouvrir l’espace de formation et à retrouver la
            progression. La connexion utilise un code à usage unique reçu par
            courriel. Les données pédagogiques comprennent les réponses, les
            aides utilisées, la progression et, si vous choisissez de jouer,
            les points et crédits.
          </p>
          <h2>Choisir ses usages</h2>
          <p>
            Le jeu et les classements restent facultatifs. Les retours de bêta
            sont séparés du travail pédagogique. Aucun outil publicitaire ou
            mesure d’audience facultative n’est chargé par cette nouvelle
            interface.
          </p>
          <h2>Stockage et accès</h2>
          <p>
            Les accès aux cours sont vérifiés côté serveur. Les paramètres
            de région, les durées de conservation, la base légale et les
            modalités d’exercice des droits doivent être renseignés par le
            responsable du traitement avant l’ouverture aux élèves.
          </p>
          <p>
            Les favoris sont conservés dans le navigateur. Les cookies de
            connexion servent au fonctionnement du compte.
          </p>
          <h2>Assistant et services externes</h2>
          <p>
            Aucune nouvelle transmission à un service d’IA n’est
            déclenchée par l’ouverture de ce site. Toute future activation
            doit préciser le fournisseur et les données envoyées.
          </p>
          <a
            href="https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles"
            target="_blank"
            rel="noreferrer"
          >
            Les droits expliqués par la CNIL
            <ArrowUpRight />
          </a>
        </>
      ) : page === "accessibilite" ? (
        <>
          <p className="eyebrow">UTILISER CAP CGE</p>
          <h1>Accessibilité</h1>
          <p>
            L’interface prévoit navigation au clavier, libellés accessibles,
            zoom et adaptation aux petits écrans. Les animations respectent les
            préférences de réduction des mouvements.
          </p>
          <p>
            Le niveau de conformité n’est pas évalué : aucun audit
            réglementaire complet n’a été réalisé. Cette page ne
            constitue pas une déclaration de conformité RGAA.
          </p>
          <a
            href="https://accessibilite.numerique.gouv.fr/"
            target="_blank"
            rel="noreferrer"
          >
            Référentiel officiel d’accessibilité
            <ArrowUpRight />
          </a>
        </>
      ) : (
        <>
          <p className="eyebrow">CONCEPTION ET RÉFÉRENCES</p>
          <h1>Les sources du projet</h1>
          <p>
            La direction visuelle reprend l’image de référence fournie par
            Christian : fond lavande, navigation latérale violette, cartes
            blanches et typographie géométrique. L’identité de la police
            originale et les droits des illustrations de cette capture ne sont
            pas établis. Cette version utilise Manrope et les icônes Phosphor,
            distribuées sous licences libres.
          </p>
          {[
            ["Vercel · hébergement et versions", "https://vercel.com/docs"],
            ["Neon · base de données et connexion", "https://neon.com/docs"],
            [
              "GitHub · collaboration et historique",
              "https://docs.github.com",
            ],
            ["CNIL · protection des données", "https://www.cnil.fr"],
            ["W3C · accessibilité", "https://www.w3.org/WAI/"],
            ["Phosphor · icônes", "https://phosphoricons.com/"],
            ["Manrope · typographie", "https://github.com/sharanda/manrope"],
          ].map(([t, u]) => (
            <p key={u}>
              <a href={u} target="_blank" rel="noreferrer">
                {t}
                <ArrowUpRight size={15} />
              </a>
            </p>
          ))}
          <p>
            La bibliographie détaillée est conservée dans la documentation du
            dépôt.
          </p>
        </>
      )}
    </article>
  );
}
