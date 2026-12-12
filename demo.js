/** The password a demo account is set up with when the invite is accepted. */
export const DEMO_PASSWORD = "1234567";

/**
 * Sample KYC captures a demo account is approved with, so the admin has a
 * record to open and review in the applications console.
 */
export const DEMO_KYC = {
  id_type: "philsys",
  id_number: "DEMO-0001",
  id_front_uri:
    "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/5623b4d4ba16c530c4219b4d381ca20c_generated_image.png",
  id_back_uri:
    "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/5dd07014782aa83fb3a80de639063187_generated_image.png",
  selfie_uri:
    "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/dfcf92e1475043cc76bad4e0938ebdfb_generated_image.png",
  face_match_score: 96,
  liveness_passed: true,
};