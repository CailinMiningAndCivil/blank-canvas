import { Routes, Route, Navigate } from "react-router-dom";
import { ScrollToTop } from "./components/ScrollToTop";
import Index from "./pages/Index";
import Courses from "./pages/Courses";
import RPL from "./pages/courses/RPL";
import RPLAd from "./pages/courses/RPLAd";
import TicketsTraining from "./pages/courses/TicketsTraining";
import ShortCourses from "./pages/courses/ShortCourses";
import VOC from "./pages/courses/VOC";
import FullDay from "./pages/courses/FullDay";
import Excavator from "./pages/courses/machines/Excavator";
import ExcavatorTrainingPerth from "./pages/courses/machines/ExcavatorTrainingPerth";
import WheelLoader from "./pages/courses/machines/WheelLoader";
import Moxy from "./pages/courses/machines/Moxy";
import MoxyTrainingPerth from "./pages/courses/machines/MoxyTrainingPerth";
import Roller from "./pages/courses/machines/Roller";
import Watercart from "./pages/courses/machines/Watercart";
import IntegratedToolCarrier from "./pages/courses/machines/IntegratedToolCarrier";
import Book from "./pages/Book";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import About from "./pages/About";
import Contact from "./pages/Contact";
import DiscoveryCall from "./pages/DiscoveryCall";
import CTFFunding from "./pages/CTFFunding";
import NotFound from "./pages/NotFound";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RtoDataSuccess from "./pages/RtoDataSuccess";
import Recruitment from "./pages/Recruitment";
import Affiliate from "./pages/Affiliate";
import Ambassador from "./pages/Ambassador";
import AmbassadorThankYou from "./pages/AmbassadorThankYou";
import ReturningStudent from "./pages/ReturningStudent";
import FreeReturnPolicy from "./pages/FreeReturnPolicy";
import RefresherTraining from "./pages/RefresherTraining";
import RigidHaulTruckApplication from "./pages/RigidHaulTruckApplication";
import RigidHaulTruckBooking from "./pages/RigidHaulTruckBooking";
import RigidHaulTruckSchedule from "./pages/RigidHaulTruckSchedule";
import SignatureBackfill from "./pages/admin/SignatureBackfill";
import LogbookAdmin from "./pages/admin/Logbook";
import FAQ from "./pages/FAQ";
import SignLogbook from "./pages/SignLogbook";
import TrainerLogbook from "./pages/TrainerLogbook";
import MyLogbook from "./pages/MyLogbook";
import Competition from "./pages/Competition";
import Migration from "./pages/Migration";
import RtoDashboard from "./pages/RtoDashboard";
import StarterBundleLanding from "./pages/StarterBundleLanding";
import StarterBundleThankYou from "./pages/StarterBundleThankYou";
import StarterBundleTraining from "./pages/StarterBundleTraining";
import StarterBundleTrainingThankYou from "./pages/StarterBundleTrainingThankYou";

const CareersRedirect = () => {
  if (typeof window !== "undefined") {
    window.location.href = "https://resume.cailinconnex.com.au/";
  }
  return null;
};

export const AppRoutes = () => (
  <>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/courses" element={<Courses />} />
      <Route path="/sign-logbook/:token" element={<SignLogbook />} />
      <Route path="/my-logbook/:token" element={<MyLogbook />} />
      <Route path="/rpl" element={<RPL />} />
      <Route path="/rplad" element={<RPLAd />} />
      <Route path="/courses/bundles" element={<TicketsTraining />} />
      <Route path="/courses/short-courses" element={<ShortCourses />} />
      <Route path="/courses/voc" element={<VOC />} />
      <Route path="/courses/full-day" element={<FullDay />} />
      <Route path="/courses/excavator" element={<Excavator />} />
      <Route path="/courses/excavator-training-perth" element={<ExcavatorTrainingPerth />} />
      <Route path="/courses/wheel-loader" element={<WheelLoader />} />
      <Route path="/courses/moxy" element={<Moxy />} />
      <Route path="/courses/moxy-training-perth" element={<MoxyTrainingPerth />} />
      <Route path="/courses/roller" element={<Roller />} />
      <Route path="/courses/watercart" element={<Watercart />} />
      <Route path="/courses/integrated-tool-carrier" element={<IntegratedToolCarrier />} />
      <Route path="/book" element={<Book />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/privatecall" element={<DiscoveryCall />} />
      <Route path="/ctf-funding" element={<CTFFunding />} />
      <Route path="/termsandconditions" element={<TermsAndConditions />} />
      <Route path="/privacypolicy" element={<PrivacyPolicy />} />
      <Route path="/rtodata-success" element={<RtoDataSuccess />} />
      <Route path="/recruitment" element={<Recruitment />} />
      <Route path="/affiliate" element={<Affiliate />} />
      <Route path="/ambassador" element={<Ambassador />} />
      <Route path="/ambassador/thank-you" element={<AmbassadorThankYou />} />
      <Route path="/returning-student" element={<ReturningStudent />} />
      <Route path="/free-returns" element={<ReturningStudent />} />
      <Route path="/free-return-policy" element={<FreeReturnPolicy />} />
      <Route path="/refresher-training" element={<RefresherTraining />} />
      <Route path="/rigid-haul-truck-traineeship" element={<Navigate to="/rigid-haul-truck-booking" replace />} />
      <Route path="/rigid-haul-truck-application" element={<RigidHaulTruckApplication />} />
      <Route path="/rigid-haul-truck-booking" element={<RigidHaulTruckBooking />} />
      <Route path="/rigid-haul-truck-schedule" element={<RigidHaulTruckSchedule />} />
      <Route path="/admin/signature-backfill" element={<SignatureBackfill />} />
      <Route path="/admin/logbook" element={<LogbookAdmin />} />
      <Route path="/trainer/logbook" element={<TrainerLogbook />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/practical-assessments" element={<Navigate to="/courses" replace />} />
      <Route path="/cailin-courses" element={<Navigate to="/courses" replace />} />
      <Route path="/e-book" element={<Navigate to="/courses" replace />} />
      <Route path="/groups" element={<Navigate to="/" replace />} />
      <Route path="/competition" element={<Competition />} />
      <Route path="/migration" element={<Migration />} />
      <Route path="/rto-dashboard" element={<RtoDashboard />} />
      <Route path="/starter-bundle-booking" element={<StarterBundleLanding />} />
      <Route path="/starter-bundle-booking/thank-you" element={<StarterBundleThankYou />} />
      <Route path="/starter-bundle-training" element={<StarterBundleTraining />} />
      <Route path="/starter-bundle-training/thank-you" element={<StarterBundleTrainingThankYou />} />
      <Route path="/careers" element={<CareersRedirect />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </>
);
