import React from "react"
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer"
import { z } from "zod"

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    backgroundColor: "#4f3729",
    padding: 20,
    width: 908,
    height: 642,
  },
  businessContact: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 8,
    backgroundColor: "#946947",
    color: "white",
    position: "absolute",
    bottom: 30,
    width: "860px", // Adjusted for PDF
  },
  mainImg: {
    width: "540px",
    position: "absolute",
    bottom: 80,
    right: 40,
    borderRadius: 8,
  },
  mainHeading: {
    position: "absolute",
    top: 20,
    left: 30,
    color: "#ffe0c5",
    textTransform: "uppercase",
    fontSize: 28,
  },
  mainContainer: {
    position: "absolute",
    top: 100,
    left: 30,
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  container: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBox: {
    padding: 4,
    backgroundColor: "#d09b60",
    borderRadius: 8,
    width: 32,
    height: 32,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  specTitle: {
    color: "#d09b60",
    paddingLeft: 8,
    fontSize: 24,
  },
  specValue: {
    color: "white",
    fontSize: 24,
  },
  zoomDiv: {
    width: 200,
    height: 200,
    backgroundColor: "#946947",
    transform: "rotate(45deg)",
    borderRadius: "50%",
    borderBottomRightRadius: "0",
    position: "absolute",
    top: 40,
    right: 50,
  },
  zoomImg: {
    transform: "rotate(-45deg)",
    width: 180,
    height: 180,
    borderRadius: "50%",
    position: "absolute",
    top: 10,
    right: 10,
  },
})

// React Component for the PDF

const templateData = {
  designIdArr: [
    {
      designId: "VCM-123",
      quality: "Punja Durry",
      size: "2.6 x 4.6 (ft)",
      color: "Beige/Green",
      woolen: "80%",
      cotton: "20%",
      price: "$ 2.46",  
      img1: "/obeetee-carpets.png",
      img2: "/obeetee-carpets.png",
    },
    {
      designId: "VCM-456",
      quality: "Rajasthani Durry",
      size: "3.2 x 4.6 (ft)",
      color: "Brown/Maroon",
      woolen: "85%",
      cotton: "15%",
      price: "$ 3.46",
      img1: "/obeetee-carpets.png",
      img2: "/obeetee-carpets.png",
    },
  ],
  companyEmail: "contact@obeetee.com",
  companyName: "Obeetee Carpets",
}

const Template1 = (templateData) => (
  <Document>
    {templateData.designIdArr.map((designData, index)=>(
      <Page size={[908, 642]} rotate={90} style={styles.page}>
      <View style={styles.businessContact}>
        <Text>Email: {templateData.companyEmail}</Text>
        <Text>{templateData.companyName}</Text>
      </View>
      <Image src={designData.carpetPic} style={styles.mainImg} />
      <Text style={styles.mainHeading}>Description</Text>
      <View style={styles.mainContainer}>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Quality :</Text>
          <Text style={styles.specValue}>{designData.quality}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Size :</Text>
          <Text style={styles.specValue}>{designData.size}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Design :</Text>
          <Text style={styles.specValue}>{designData.designId}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Color :</Text>
          <Text style={styles.specValue}>{designData.color}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Woolen :</Text>
          <Text style={styles.specValue}>{designData.woolen}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Cotton :</Text>
          <Text style={styles.specValue}>{designData.cotton}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}></View>
          <Text style={styles.specTitle}>Price :</Text>
          <Text style={styles.specValue}>{designData.price}</Text>
        </View>
      </View>
      <View style={styles.zoomDiv}>
        <Image src={designData.carpetZoomPic} style={styles.zoomImg} />
      </View>
    </Page>
    ))}
  </Document>
)

export default Template1
