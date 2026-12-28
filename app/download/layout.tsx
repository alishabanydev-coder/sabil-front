import Footer from "@/component/layout/Footer";

const DownloadLayout = ({ children }) => {
  return (
    <>
      <main>{children}</main>
      <Footer />
    </>
  );
};

export default DownloadLayout;
