import { Icon } from "./UI";
export default function Contact() {
  const email = import.meta.env.VITE_CONTACT_EMAIL;
  const phone = import.meta.env.VITE_CONTACT_PHONE;
  const address = import.meta.env.VITE_CONTACT_ADDRESS;
  const map = import.meta.env.VITE_MAP_URL;
  if (!email && !phone && !address) return null;
  return (
    <section className="container section contact-section" id="contacto">
      <div>
        <span className="eyebrow">PREPARA TU VISITA</span>
        <h2>
          Nos vemos
          <br />
          <em>en la naturaleza.</em>
        </h2>
      </div>
      <div>
        {address && (
          <p>
            <Icon name="pin" /> {address}
          </p>
        )}
        {email && (
          <p>
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        )}
        {phone && (
          <p>
            <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
          </p>
        )}
        {/^https?:\/\//.test(map || "") && (
          <a
            href={map}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            Cómo llegar <Icon name="arrow" />
          </a>
        )}
      </div>
    </section>
  );
}
