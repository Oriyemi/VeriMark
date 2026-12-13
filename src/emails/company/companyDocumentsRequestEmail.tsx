
import {
  Html,
  Head,
  Body,
  Container,
  Heading,
  Text,
  Hr,
} from "@react-email/components";

type RequestedDocument = {
  name: string;
  reason: string;
  instructions?: string;
};

type CompanyDocumentsRequestEmailProps = {
  contactName: string;
  companyName: string;
  applicationReference: string;
  documents: RequestedDocument[];
};

export default function CompanyDocumentsRequestEmail({
  contactName,
  companyName,
  applicationReference,
  documents,
}: CompanyDocumentsRequestEmailProps) {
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
            Additional documents required
          </Heading>

          <Text style={styles.text}>
            Hello {contactName},
          </Text>

          <Text style={styles.text}>
            We have reviewed the application submitted for {companyName}.
            Before we can continue the verification process, we need you
            to provide the following additional documents.
          </Text>

          {documents.map((document, index) => (
            <div key={index} style={styles.document}>
              <Text style={styles.documentTitle}>
                {index + 1}. {document.name}
              </Text>

              <Text style={styles.text}>
                <strong>Reason:</strong> {document.reason}
              </Text>

              {document.instructions && (
                <Text style={styles.text}>
                  <strong>Instructions:</strong> {document.instructions}
                </Text>
              )}
            </div>
          ))}

          <Text style={styles.reference}>
            Application reference: {applicationReference}
          </Text>

          <Text style={styles.text}>
            Please sign in to your VeriMark account to provide the
            requested documents.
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
  document: {
    backgroundColor: "#F8F9FB",
    padding: "16px",
    margin: "16px 0",
    borderRadius: "8px",
  },
  documentTitle: {
    color: "#172033",
    fontSize: "15px",
    fontWeight: "bold" as const,
  },
  reference: {
    color: "#315CF5",
    fontSize: "13px",
    fontWeight: "bold" as const,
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
