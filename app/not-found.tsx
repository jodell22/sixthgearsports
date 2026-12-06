import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="content" className="not-found">
      <div className="wrap">
        <p className="eyebrow">Sixth Gear Sports</p>
        <h1>Page not found</h1>
        <p className="lead">That address is not part of this site.</p>
        <a className="button" href="/">
          Back to the front page
        </a>
      </div>
    </main>
    <Footer />
    </>
  );
}
