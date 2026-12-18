
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Laptop,
  Users,
  Trophy,
  GraduationCap,
  Heart,
  Mic2,
  MapPin,
  Mail,
  Menu,
  Handshake,
  Monitor,
} from "lucide-react";
import { cms } from "@/lib/cms";

const programmeIcons = {
  BookOpen,
  Monitor,
  Trophy,
  Mic2,
};

const pillars = [
  {
    icon: BookOpen,
    title: "Education",
    text: "Access to knowledge"
  },
  {
    icon: Laptop,
    title: "Technology",
    text: "Digital empowerment"
  },
  {
    icon: Users,
    title: "Community",
    text: "Collective development"
  },
  {
    icon: Trophy,
    title: "Excellence",
    text: "Unlocking potential"
  },
];

export default async function Home() {
  const [programmeEntries, galleryEntries, highlightEntries] = await Promise.all([
    cms.getEntries("programmes"),
    cms.getEntries("libraryGallery"),
    cms.getEntries("communityHighlights"),
  ]);
  const programmes = programmeEntries
    .filter((entry) => entry.data.status === "published")
    .sort((first, second) => first.data.order - second.data.order)
    .map((entry) => ({
      ...entry.data,
      icon: programmeIcons[entry.data.icon],
      href: "#programmes",
    }));
  const gallery = galleryEntries
    .filter((entry) => entry.data.status === "published")
    .sort((first, second) => first.data.order - second.data.order);
  const highlight = highlightEntries
    .filter((entry) => entry.data.status === "published")
    .sort((first, second) => first.data.order - second.data.order)[0]?.data;

  return (
    <main>

      {/* TOP INFORMATION BAR */}

      <div className="top-strip">
        <div className="top-inner">

          <span className="motto">
            Knowledge. Opportunity. Transformation.
          </span>

          <div className="top-contact">

            <span>
              <MapPin size={13}/>
              Mathare, Nairobi
            </span>

            <a href="#contact">
              <Mail size={13}/>
              Contact the library
            </a>



          </div>
        </div>
      </div>


      {/* MAIN NAVIGATION */}

      <header className="main-header">
        <div className="header-inner">

          <Link href="/" className="brand"
            aria-label="Mathare Community Centre Library home">

            <div className="brand-mark">
              <BookOpen size={31}/>
              <span className="brand-spark">✦</span>
              <small>MATHARE</small>
            </div>

            <span className="brand-name">
              MATHARE COMMUNITY<br/>
              CENTRE LIBRARY
            </span>

          </Link>

          <nav className="desktop-nav"
            aria-label="Main navigation">

            <a className="active" href="#">Home</a>
            <a href="#about">About Us <span className="nav-chevron" aria-hidden="true" /></a>
            <a href="#library">Our Library <span className="nav-chevron" aria-hidden="true" /></a>
            <a href="#programmes">Programmes <span className="nav-chevron" aria-hidden="true" /></a>
            <Link href="/student">Student Hub <span className="nav-chevron" aria-hidden="true" /></Link>
            <a href="#get-involved">Opportunities <span className="nav-chevron" aria-hidden="true" /></a>
            <a href="#impact">Our Impact <span className="nav-chevron" aria-hidden="true" /></a>
            <a href="#get-involved">Get Involved <span className="nav-chevron" aria-hidden="true" /></a>
            <a href="#contact">Contact</a>

          </nav>

          <Link className="search-button"
            href="/student" aria-label="Open the student hub">
            <GraduationCap size={19}/>
          </Link>

          <details className="mobile-menu">

            <summary aria-label="Open navigation">
              <Menu size={25}/>
            </summary>

            <nav>
              <a href="#about">About Us</a>
              <a href="#library">Our Library</a>
              <a href="#programmes">Programmes</a>
              <Link href="/student">Student Hub</Link>
              <a href="#opportunities">Opportunities</a>
              <a href="#impact">Our Impact</a>
              <a href="#get-involved">Get Involved</a>
              <a href="#contact">Contact</a>
            </nav>

          </details>

        </div>
      </header>


      {/* HERO SECTION */}

      <section className="hero" id="library">

        <div className="hero-shade"/>

        <div className="hero-inner">

          <div className="hero-copy">

            <p className="hero-kicker">
              A PLACE TO LEARN, GROW & BELONG
            </p>

            <h1>
              A Glimmer<br/>
              of <em>Hope.</em>
            </h1>

            <div className="gold-rule"/>

            <h2>
              Empowering Minds. Transforming Futures.
            </h2>

            <p className="hero-description">
              Discover a place where knowledge opens doors,
              young minds find opportunities and communities
              grow together.
            </p>

            <div className="hero-actions">

              <a className="button-red" href="#programmes">
                <BookOpen size={17}/>
                Explore Our Library
                <ArrowRight size={16}/>
              </a>

              <a className="button-outline" href="#get-involved">
                <Heart size={17} fill="currentColor"/>
                Support Our Mission
              </a>

            </div>

          </div>

          <div className="hero-quote">
            “Books today,<br/>
            a brighter tomorrow.”
            <span/>
          </div>

        </div>
      </section>


      {/* CORE PILLARS */}

      <section className="pillars container"
        aria-label="Our values">

        {pillars.map(({icon: Icon, title, text}) => (

          <div className="pillar" key={title}>

            <span className="pillar-icon">
              <Icon size={23}/>
            </span>

            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>

          </div>

        ))}

      </section>


      {gallery.length > 0 && (
        <section className="library-gallery-section" aria-labelledby="library-gallery-title">
          <div className="container">
            <div className="section-heading gallery-heading">
              <div>
                <p className="eyebrow">A LOOK INSIDE</p>
                <h2 id="library-gallery-title"><span />Life at the library</h2>
              </div>
              <p>Books, shared learning, and time together at Mathare Community Centre Library.</p>
            </div>
            <div className="gallery-grid">
              {gallery.map(({ slug, data }) => (
                <figure className="gallery-card" key={slug}>
                  <div className="gallery-photo">
                    <Image
                      src={data.image}
                      alt={data.altText}
                      fill
                      sizes="(max-width: 620px) 46vw, (max-width: 1000px) 30vw, 360px"
                    />
                  </div>
                  <figcaption>{data.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROGRAMMES */}

      <section className="programmes-section container"
        id="programmes">

        <div className="section-heading">

          <h2>
            <span/>
            Our Programmes
          </h2>

          <a href="#get-involved">
            View All Programmes
            <ArrowRight size={14}/>
          </a>

        </div>

        <div className="programme-layout">

          <div className="programme-cards">

            {programmes.map(
              ({title, subtitle, image, icon: Icon, href}) => (

              <Link href={href}
                className="programme-card"
                key={title}>

                <Image
                  src={image}
                  alt={title}
                  fill
                  sizes="(max-width: 700px) 80vw, 18vw"
                />

                <div className="programme-overlay"/>

                <div className="programme-info">

                  <Icon size={22}/>

                  <strong>{title}</strong>

                  <small>{subtitle}</small>

                </div>

              </Link>

            ))}

          </div>


          {/* STUDENT PORTAL */}

          <Link href="/student" className="student-promo">

            <div className="student-promo-content">

              <GraduationCap size={34}/>

              <div>
                <h3>Student Portal</h3>
                <p>Your Learning. Our Priority.</p>
              </div>

              <ul>
                <li>Access digital library</li>
                <li>Find scholarships & opportunities</li>
                <li>Join programmes & events</li>
                <li>Track your progress</li>
              </ul>

              <span className="student-cta">
                Login / Register
                <ArrowRight size={15}/>
              </span>

            </div>

          </Link>

        </div>
      </section>


      {/* IMPACT SECTION */}

      <section className="impact-band" id="impact">
        <div className="impact-inner container">
          <div className="impact-title">
            <h2>Our Impact</h2>
            <span />
          </div>
          {highlight && (
            <div className="impact-stat">
              <Users size={29} />
              <div>
                <strong>{highlight.impactNumber}</strong>
                <small>{highlight.impactLabel}</small>
              </div>
            </div>
          )}
          <a className="impact-cta" href="#get-involved">
            <Handshake size={34} />
            <span>
              <strong>Be Part of the Story</strong>
              <small>Volunteer. Donate. Partner.</small>
            </span>
            <b>
              Get Involved
              <ArrowRight size={14} />
            </b>
          </a>
        </div>
      </section>

      {/* COMMUNITY STORY */}

      {highlight && (
        <section className="community-impact container" id="about" aria-labelledby="community-impact-title">
          <div className="community-copy">
            <p className="eyebrow">{highlight.eyebrow}</p>
            <h2 id="community-impact-title">{highlight.title}</h2>
            <p className="community-lede">{highlight.summary}</p>
            <p className="community-context">{highlight.context}</p>
            <div className="community-support">
              <p className="eyebrow">WITH THANKS TO</p>
              <strong>{highlight.supporter}</strong>
              <p>{highlight.supporterNote}</p>
            </div>
            <a className="community-contact" href={`mailto:${highlight.contactEmail}`}>
              <Mail size={16} />
              {highlight.contactEmail}
            </a>
          </div>
          <figure className="community-source">
            <Image
              src={highlight.sourceImage}
              alt={highlight.sourceAlt}
              width={1080}
              height={1040}
              sizes="(max-width: 620px) 100vw, 390px"
            />
            <figcaption>
              <span className="community-source-label">COMMUNITY UPDATE</span>
              {highlight.sourceCaption}
            </figcaption>
          </figure>
        </section>
      )}


      {/* GET INVOLVED */}

      <section className="involved-section"
        id="get-involved">

        <div className="container involved-inner">

          <div>

            <p className="eyebrow">MAKE A DIFFERENCE</p>

            <h2>
              Help open another door of opportunity.
            </h2>

            <p>
              Support the library through volunteering,
              book donations, mentorship, partnerships
              or sharing your skills.
            </p>

          </div>

          <div className="involved-actions">

            <a className="button-red"
              href="#contact">

              Become a Volunteer
              <ArrowRight size={16}/>

            </a>

            <a className="button-light"
              href="#contact">

              Partner with Us

            </a>

          </div>

        </div>

      </section>


      {/* FOOTER */}

      <footer id="contact">

        <div className="container footer-inner">

          <div>

            <strong>
              MATHARE COMMUNITY CENTRE LIBRARY
            </strong>

            <p>
              Knowledge. Opportunity. Transformation.
            </p>

          </div>

          <div>

            <span>
              <MapPin size={15}/>
              Mathare, Nairobi, Kenya
            </span>

            <a href={highlight ? `mailto:${highlight.contactEmail}` : "#get-involved"}>
              <Mail size={15}/>
              {highlight ? highlight.contactEmail : "Get in touch with the library"}
            </a>

          </div>

          <small>
            © {new Date().getFullYear()}
            Mathare Community Centre Library.
            All rights reserved.
          </small>

        </div>

      </footer>

    </main>
  );
}
