import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";

// Define styles for the PDF
const styles = StyleSheet.create({
  page: {
    backgroundColor: "#e3e3e3",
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
    backgroundColor: "#262626",
    color: "white",
    position: "absolute",
    bottom: 30,
    width: "860px", // Adjusted for PDF
  },
  mainImg: {
    width: "500px",
    position: "absolute",
    bottom: 80,
    right: 40,
    borderRadius: 8,
  },
  mainHeading: {
    position: "absolute",
    top: 20,
    left: 30,
    color: "#262626",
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
    backgroundColor: "#ffffff",
    borderRadius: 8,
    width: 32,
    height: 32,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  specTitle: {
    color: "#262626",
    paddingLeft: 8,
    fontSize: 24,
  },
  specValue: {
    color: "#0b1359",
    fontSize: 24,
  },
  zoomDiv: {
    width: 200,
    height: 200,
    backgroundColor: "#262626",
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
});

// React Component for the PDF
const Template3 = ({ templateData, orgEmail, orgName }) => (
  <Document>
    {templateData.map((designData, index)=>(
      <Page key={index} size={[908, 642]} rotate={90} style={styles.page}>
      <View style={styles.businessContact}>
        <Text>Email: {orgEmail || "email not found"}</Text>
        <Text>{orgName || "name not found"}</Text>
      </View>
      <Image src={designData.carpetPic || "https://media.istockphoto.com/id/1301012594/photo/old-red-persian-carpet-texture-abstract-ornament.jpg?s=612x612&w=0&k=20&c=vsfh_v8Q5IpsHbC5AXUTCf_XFV5MYjx9Onjbq7BQAN4="} style={styles.mainImg} />
      <Text style={styles.mainHeading}>Description</Text>
      <View style={styles.mainContainer}>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790221/percent_g1thnp.png"} alt="percent" width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Quality :</Text>
          <Text style={styles.specValue}>{designData.quality}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790373/ruler_hd1kmg.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Size :</Text>
          <Text style={styles.specValue}>{designData.carpetsize.width} x {designData.carpetsize.height} {designData.designUnit}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790366/frame_yb4ufa.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Design :</Text>
          <Text style={styles.specValue}>{designData.designNo}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790358/palette_ybtdii.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Ground Color :</Text>
          <Text style={styles.specValue}>{designData.groundcolor}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790353/paint-bucket_y4d1vv.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Border Color :</Text>
          <Text style={styles.specValue}>{designData.bordercolor}</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790347/shell_r46k6r.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Woolen :</Text>
          <Text style={styles.specValue}>{designData.woolenyarn}%</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790347/shell_r46k6r.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Cotton :</Text>
          <Text style={styles.specValue}>{designData.cottonyarn}%</Text>
        </View>
        <View style={styles.container}>
          <View style={styles.iconBox}>
            <Image src={"https://res.cloudinary.com/dmqr8vdej/image/upload/v1737790327/banknote_ffzzsq.png"} width={24} height={24}/>
          </View>
          <Text style={styles.specTitle}>Price :</Text>
          <Text style={styles.specValue}>{designData.designCurrency} {designData.designPrice}</Text>
        </View>
      </View>
      <View style={styles.zoomDiv}>
        <Image src={designData.carpetZoomPic || "https://media.istockphoto.com/id/1301012594/photo/old-red-persian-carpet-texture-abstract-ornament.jpg?s=612x612&w=0&k=20&c=vsfh_v8Q5IpsHbC5AXUTCf_XFV5MYjx9Onjbq7BQAN4="} style={styles.zoomImg} />
      </View>
    </Page>
    ))}
  </Document>
);

export default Template3;