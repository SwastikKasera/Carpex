import React from "react";
import { Document, Page, Text, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { backgroundColor: "#e0e0e0", padding: 30 },
  header: { fontSize: 18, marginBottom: 10 },
  body: { fontSize: 12, color: "#555" },
});

const Template2 = ({ header, body }) => (
  <Document>
    <Page style={styles.page}>
      <Text style={styles.header}>{header}</Text>
      <Text style={styles.body}>{body}</Text>
    </Page>
  </Document>
);

export default Template2;
