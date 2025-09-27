import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Img,
  Text,
  Link,
} from "@react-email/components";

export default function ConfirmationEmail({
  userName,
  confirmationUrl,
}: {
  userName: string;
  confirmationUrl: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>Bekreft din registrering hos Teknologiporten</Preview>
      <Body style={{ backgroundColor: "#f4f4f4", padding: "20px" }}>
        <Container
          style={{
            backgroundColor: "#fff",
            padding: "40px",
            borderRadius: "8px",
          }}
        >
          <Img
            src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/teknologiporten.jpg"
            width="120"
            alt="Teknologiporten logo"
          />
          <Text style={{ fontSize: "18px", margin: "20px 0" }}>
            Hei {userName},
          </Text>
          <Text>Takk for at du registrerte deg hos Teknologiporten!</Text>
          <Text>
            Klikk på lenken under for å bekrefte e-postadressen din og aktivere
            kontoen:
          </Text>
          <Text>
            <Link
              href={confirmationUrl}
              target="_blank"
              style={{ color: "#003087" }}
            >
              Bekreft e-postadresse
            </Link>
          </Text>
          <Text style={{ fontSize: "12px", color: "#999", marginTop: "30px" }}>
            Har du ikke bedt om å registrere deg? Da kan du se bort fra denne
            e-posten.
          </Text>
          <Text style={{ fontSize: "12px", color: "#999", marginTop: "30px" }}>
            Med vennlig hilsen,
            <br />
            Teknologiporten
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
