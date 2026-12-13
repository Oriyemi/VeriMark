
import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Hr,
} from "@react-email/components";

type CompanyRejectionEmailProps = {
  contactName: string;
  companyName: string;
};

export default function CompanyRejectionEmail({
  contactName,
  companyName,
}: CompanyRejectionEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Heading style={styles.logo}>
            VeriMark
          </Heading>

          <Hr style={styles.divider} />

          <Heading style={styles.heading}>
            Company application update
          </Heading>

          <Text style={styles.text}>
            Hello {contactName},
          </Text>

          <Text style={styles.text}>
            Thank you for submitting {companyName} for verification on
            VeriMark.
          </Text>

          <Text style={styles.text}>
            After reviewing your application, we regret to inform you
            that it has not been approved.
          </Text>

          <Text style={styles.text}>
            If you require further clarification, please contact
            VeriMark Administration.
          </Text>

          <Text style={styles.text}>
            Regards,
            <br />
            VeriMark Administration
          </Text>

          <Hr style={styles.divider} />

          <Text style={styles.footer}>
            This is an official communication from VeriMark Administration.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: "#F5F7FB",
    fontFamily: "Arial, sans-serif",
  },
  container: {
    backgroundColor: "#FFFFFF",
    margin: "40px auto",
    padding: "32px",
    borderRadius: "10px",
    maxWidth: "560px",
  },
  logo: {
    color: "#315CF5",
    fontSize: "25px",
    fontWeight: "bold" as const,
  },
  heading: {
    color: "#172033",
    fontSize: "22px",
  },
  text: {
    color: "#526078",
    fontSize: "14px",
    lineHeight: "24px",
  },
  divider: {
    borderColor: "#E9ECF2",
    margin: "24px 0",
  },
  footer: {
    color: "#98A2B3",
    fontSize: "11px",
    lineHeight: "18px",
  },
};
