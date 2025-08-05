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

export default function ResetPasswordEmail({
  userName,
  resetUrl,
}: {
  userName: string;
  resetUrl: string;
}) {
  return (
    <Html>
      <Head />
      <Preview>Tilbakestill passordet ditt hos Teknologiporten</Preview>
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
          <Text>
            Vi har mottatt en forespørsel om å tilbakestille passordet ditt.
          </Text>
          <Text>Klikk på lenken under for å lage et nytt passord:</Text>
          <Text>
            <Link href={resetUrl} target="_blank" style={{ color: "#003087" }}>
              Tilbakestill passord
            </Link>
          </Text>
          <Text style={{ fontSize: "12px", color: "#999", marginTop: "30px" }}>
            Hvis du ikke har bedt om dette, kan du trygt ignorere denne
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
