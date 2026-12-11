import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  GraduationCap,
  Globe2,
  ShieldCheck,
  Check,
  Sparkles,
  Bookmark,
  CalendarDays,
  BookOpen,
  UserRound,
  BadgeCheck,
  Lightbulb,
  ChevronDown,
} from "lucide-react";
import { useState } from "react";
import campus from "../assets/campus-students.png.asset.json";
import { mediaUrl } from "../lib/media";
import { OpportunityCard } from "../components/academia/opportunity-card";
import { sampleOpportunities } from "../lib/opportunities";
import { pageMeta } from "../lib/meta";
export const Route = createFileRoute("/")({
  head: () =>
    pageMeta(
      "Discover Opportunities. Fund Your Future.",
      "Find scholarships, grants and fellowships for your next academic chapter.",
    ),
  component: Index,
});
function Index() {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [country, setCountry] = useState("");
  const navigate = useNavigate();
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow pill">
              <span className="tiny-dot" /> BIG DREAMS. REAL OPPORTUNITIES.
            </div>
            <h1>
              Your Future Starts
              <br />
              With the{" "}
              <span>
                Right
                <br className="desktop-break" /> Opportunity.
              </span>
            </h1>
            <p>
              Discover scholarships, grants, fellowships, and funding opportunities designed to help
              you achieve your academic goals.
            </p>
            <div className="hero-buttons">
              <Link to="/scholarships" className="button primary">
                Find Scholarships <ArrowUpRight size={18} />
              </Link>
              <Link to="/opportunities" className="button secondary">
                Explore Opportunities <ArrowRight size={17} />
              </Link>
            </div>
            <div className="hero-trust">
              <div className="avatar-stack">
                <span>KA</span>
                <span>AM</span>
                <span>JN</span>
                <span>
                  <GraduationCap size={18} />
                </span>
              </div>
              <div>
                <strong>Your ambition belongs here.</strong>
                <small>Thousands of possibilities. One place to start.</small>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="photo-decoration" />
            <img
              className="hero-photo"
              src={mediaUrl(campus)}
              width="1152"
              height="1440"
              alt="African university students studying together on campus"
              fetchPriority="high"
            />
            <div className="floating-note top-note">
              <span className="note-icon">
                <GraduationCap size={23} />
              </span>
              <div>
                <strong>Your next chapter awaits</strong>
                <small>Education without boundaries</small>
              </div>
              <span className="check-icon">
                <Check size={14} />
              </span>
            </div>
            <div className="floating-note bottom-note">
              <span className="note-icon">
                <Globe2 size={24} />
              </span>
              <div>
                <strong>A world of opportunity</strong>
                <small>Find funding. Follow your ambition.</small>
              </div>
              <ArrowUpRight size={20} />
            </div>
            <div className="photo-caption">
              <span className="tiny-dot" /> MADE FOR YOUR NEXT BIG STEP
            </div>
          </div>
        </div>
        <div className="container hero-features">
          <span>
            <ShieldCheck size={17} />
            Thoughtfully curated
          </span>
          <span>
            <Globe2 size={17} />
            Local & international opportunities
          </span>
          <span>
            <GraduationCap size={18} />
            Every stage of your journey
          </span>
          <span>
            <Check size={17} />
            Free to explore
          </span>
        </div>
      </section>
      <section className="search-section container">
        <div className="search-heading">
          <div>
            <span className="eyebrow">LET’S FIND YOUR NEXT CHAPTER</span>
            <h2>Find opportunities that fit your goals.</h2>
          </div>
          <span className="search-annotation">
            Your future is worth exploring <Sparkles size={16} />
          </span>
        </div>
        <form
          className="home-search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/scholarships", search: { q, level, country } });
          }}
        >
          <label className="keyword-input">
            <Search size={20} />
            <input
              aria-label="Search opportunities"
              placeholder="Scholarship, keyword, or field of study"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <label>
            <GraduationCap size={19} />
            <select
              aria-label="Study level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="">Study level</option>
              {["Undergraduate", "Masters", "PhD"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <label>
            <Globe2 size={18} />
            <select
              aria-label="Study destination"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            >
              <option value="">Study destination</option>
              {["Kenya", "United Kingdom", "Germany", "Canada", "South Africa"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>
          <button className="button primary">
            <Search size={17} />
            Find Opportunities
          </button>
        </form>
        <div className="popular-searches">
          <span>Popular searches:</span>
          {["Fully funded", "Undergraduate", "Masters", "PhD"].map((x) => (
            <Link
              key={x}
              to="/scholarships"
              search={x === "Fully funded" ? { funding: x } : { level: x }}
            >
              {x}
            </Link>
          ))}
        </div>
      </section>
      <section className="section featured-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">OPPORTUNITIES WORTH EXPLORING</span>
              <h2>One opportunity can change everything.</h2>
              <p>Discover the kind of funding that could open your next door.</p>
            </div>
            <Link to="/scholarships" className="text-link">
              View all opportunities <ArrowRight size={17} />
            </Link>
          </div>
          <div className="sample-disclaimer">
            <Lightbulb size={15} /> Preview our sample catalog. These are illustrative
            opportunities, not verified current offers.
          </div>
          <div className="opportunity-grid">
            {sampleOpportunities.slice(0, 3).map((item) => (
              <OpportunityCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>
      <section className="section category-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THERE’S A PATH FOR EVERY AMBITION</span>
              <h2>Where do you want to go next?</h2>
              <p>Find support for every stage of your academic journey.</p>
            </div>
          </div>
          <div className="category-grid">
            {[
              {
                title: "Undergraduate",
                subtitle: "Your first degree. Your first big step.",
                icon: GraduationCap,
                level: "Undergraduate",
              },
              {
                title: "Masters",
                subtitle: "Deepen your knowledge. Expand your world.",
                icon: BookOpen,
                level: "Masters",
              },
              {
                title: "PhD & Research",
                subtitle: "New discoveries start with you.",
                icon: Lightbulb,
                level: "PhD",
              },
              {
                title: "Fully Funded",
                subtitle: "Big ambitions. Fewer financial barriers.",
                icon: Globe2,
                level: "",
              },
            ].map((item) => (
              <Link
                to="/scholarships"
                search={item.level ? { level: item.level } : { funding: "Fully funded" }}
                className="category-card"
                key={item.title}
              >
                <span className="category-icon">
                  <item.icon size={27} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.subtitle}</p>
                <ArrowUpRight size={20} />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section how-section">
        <div className="container">
          <div className="center-heading">
            <span className="eyebrow">FROM AMBITION TO ACTION</span>
            <h2>Your journey. Made simpler.</h2>
            <p>Less time searching. More time shaping your future.</p>
          </div>
          <div className="steps-grid">
            {[
              {
                title: "Create Your Account",
                text: "Start with a secure account. No student profile setup needed.",
                icon: UserRound,
              },
              {
                title: "Discover Opportunities",
                text: "Explore funding that aligns with your academic ambitions.",
                icon: Search,
              },
              {
                title: "Check Your Eligibility",
                text: "Understand the requirements and find your best-fit options.",
                icon: BadgeCheck,
              },
              {
                title: "Apply With Confidence",
                text: "Stay organized, track deadlines, and take your next step.",
                icon: ArrowUpRight,
              },
            ].map((step, i) => (
              <div className="step" key={step.title}>
                <div className="step-top">
                  <span>0{i + 1}</span>
                  <step.icon size={25} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section why-section">
        <div className="container why-grid">
          <div>
            <span className="eyebrow">BUILT AROUND YOU</span>
            <h2>
              More than a search.
              <br />A step toward your future.
            </h2>
            <p>
              We believe that potential should never be limited by access to funding. Academia Hub
              brings your possibilities into focus.
            </p>
            <Link className="text-link" to="/about">
              Get to know Academia Hub <ArrowRight size={17} />
            </Link>
          </div>
          <div className="benefits-grid">
            {[
              {
                title: "Curated Opportunities",
                text: "A clearer place to explore education funding.",
                icon: ShieldCheck,
              },
              {
                title: "Focused Discovery",
                text: "Search by your study level, destination, and funding needs.",
                icon: Sparkles,
              },
              {
                title: "Deadline Tracking",
                text: "Keep your next important date in sight.",
                icon: CalendarDays,
              },
              {
                title: "Application Resources",
                text: "Practical guidance for every next step.",
                icon: BookOpen,
              },
            ].map((x) => (
              <div key={x.title}>
                <x.icon size={24} />
                <h3>{x.title}</h3>
                <p>{x.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section resources-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A LITTLE GUIDANCE GOES A LONG WAY</span>
              <h2>Prepare for your next big yes.</h2>
              <p>Practical advice to help you put your best application forward.</p>
            </div>
            <Link to="/resources" className="text-link">
              Explore resources <ArrowRight size={17} />
            </Link>
          </div>
          <div className="resource-grid">
            {[
              {
                title: "Make your scholarship application stand out",
                tag: "APPLICATION TIPS",
                slug: "application-tips",
                icon: Bookmark,
              },
              {
                title: "Tell your story with a winning personal statement",
                tag: "PERSONAL STATEMENTS",
                slug: "personal-statement",
                icon: BookOpen,
              },
              {
                title: "Walk into your scholarship interview with confidence",
                tag: "INTERVIEW PREPARATION",
                slug: "interview-preparation",
                icon: UserRound,
              },
            ].map((x) => (
              <Link
                to="/resources/$slug"
                params={{ slug: x.slug }}
                className="resource-card"
                key={x.slug}
              >
                <div className={`resource-art ${x.slug}`}>
                  <x.icon size={60} />
                  <span className="art-line" />
                  <span className="art-circle" />
                </div>
                <div className="resource-content">
                  <span className="eyebrow">{x.tag}</span>
                  <h3>{x.title}</h3>
                  <span className="text-link">
                    Read the guide <ArrowUpRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="cta-section container">
        <div className="cta-pattern">
          <GraduationCap />
        </div>
        <span className="eyebrow">YOUR AMBITION DESERVES A CHANCE</span>
        <h2>
          Don’t let funding stand between
          <br />
          you and your dreams.
        </h2>
        <p>Your next chapter is out there. Let’s help you find it.</p>
        <div>
          <Link to="/scholarships" className="button cta-button">
            Find My Opportunities <ArrowUpRight size={18} />
          </Link>
          <Link to="/about" className="cta-learn">
            Learn more about Academia Hub <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
