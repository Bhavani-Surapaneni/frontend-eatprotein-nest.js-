// // src/modules/fitness/fitnessMasterSlice.ts
// import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";

// export interface FitnessPricing {
//   id: string;
//   category: string;
//   subCategory: string;
//   trainerPrice: number;
//   salePrice: number;
//   offerPercentage: number;
//   cgst: number;
//   sgst: number;
//   appPercentage: number;
//   appAmount: number;
//   credits: number; // Number of credits for this service
//   status: boolean;
// }

// export interface FitnessMaster {
//   id: string;
//   image: string; // Will store base64 string or URL
//   // name: string; // Remove this field
//   // description: string; // Remove this field
//   category: string;
//   subCategory: string;
//   credits: number;
//   creditValue: number; // Add credit value field
//   status: "active" | "inactive";
//   createdAt: string;
//   updatedAt: string;
//   pricings: FitnessPricing[]; // Add pricings array
// }

// interface FitnessMasterState {
//   fitnessMasters: FitnessMaster[];
//   status: "idle" | "loading" | "succeeded" | "failed";
//   error: string | null;
// }

// // ----------------------
// // FIXED CATEGORY MAPPING
// // ----------------------

// const categories = [
//   "Workouts",
//   "Yoga & Mindfulness",
//   "Diet & Nutrition",
//   "Fitness Programs",
//   "Gym & Equipment",
//   "Personal Training",
//   "Sports & Activities",
//   "Health & Recovery",
//   "Memberships & Plans",
//   "Tracking & Assessments",
// ];

// const subCategories = {
//   Workouts: [
//     "Strength Training",
//     "Cardio Training",
//     "Functional Training",
//     "HIIT (High Intensity Interval Training)",
//     "CrossFit",
//     "Bodyweight Workouts",
//     "Circuit Training",
//     "Core & Abs",
//     "Full Body Workout",
//   ],
//   "Yoga & Mindfulness": [
//     "Hatha Yoga",
//     "Vinyasa Yoga",
//     "Power Yoga",
//     "Ashtanga Yoga",
//     "Yin Yoga",
//     "Prenatal Yoga",
//     "Postnatal Yoga",
//     "Meditation",
//     "Pranayama (Breathing Exercises)",
//   ],
//   "Diet & Nutrition": [
//     "Weight Loss Diet",
//     "Weight Gain Diet",
//     "Keto Diet",
//     "Vegan Diet",
//     "High Protein Diet",
//     "Balanced Diet Plans",
//     "Meal Plans",
//     "Supplements Guidance",
//   ],
//   "Fitness Programs": [
//     "Fat Loss Program",
//     "Muscle Building Program",
//     "Home Workout Program",
//     "Beginner Fitness Program",
//     "Advanced Training Program",
//     "Transformation Program",
//     "Corporate Wellness Program",
//   ],
//   "Gym & Equipment": [
//     "Dumbbells",
//     "Barbells",
//     "Resistance Bands",
//     "Kettlebells",
//     "Treadmills",
//     "Exercise Bikes",
//     "Rowing Machines",
//     "Home Gym Equipment",
//   ],
//   "Personal Training": [
//     "Personal Trainer (In-Gym)",
//     "Online Personal Training",
//     "One-on-One Coaching",
//     "Group Training",
//     "Customized Workout Plans",
//   ],
//   "Sports & Activities": [
//     "Zumba",
//     "Aerobics",
//     "Dance Fitness",
//     "Boxing",
//     "MMA Training",
//     "Swimming",
//     "Cycling",
//     "Running",
//   ],
//   "Health & Recovery": [
//     "Physiotherapy",
//     "Stretching & Mobility",
//     "Injury Recovery",
//     "Foam Rolling",
//     "Massage Therapy",
//     "Rest & Recovery Programs",
//   ],
//   "Memberships & Plans": [
//     "Monthly Membership",
//     "Quarterly Membership",
//     "Annual Membership",
//     "Trial Pass",
//     "Day Pass",
//     "Corporate Plans",
//   ],
//   "Tracking & Assessments": [
//     "BMI Assessment",
//     "Body Fat Analysis",
//     "Fitness Assessment",
//     "Progress Tracking",
//     "Diet Tracking",
//     "Workout Logs",
//   ],
// };

// const fitnessNames = {
//   "Strength Training": [
//     "Powerlifting",
//     "Bodybuilding",
//     "Olympic Lifting",
//     "Resistance Training",
//   ],
//   "Cardio Training": [
//     "Treadmill Running",
//     "Elliptical Training",
//     "Cycling",
//     "Rowing",
//   ],
//   "Functional Training": [
//     "TRX",
//     "Kettlebell Workouts",
//     "Medicine Ball",
//     "Battle Ropes",
//   ],
//   "HIIT (High Intensity Interval Training)": [
//     "Tabata",
//     "CrossFit HIIT",
//     "Circuit HIIT",
//     "Bodyweight HIIT",
//   ],
//   CrossFit: [
//     "WOD",
//     "CrossFit Games Prep",
//     "CrossFit Endurance",
//     "CrossFit Gymnastics",
//   ],
//   "Bodyweight Workouts": [
//     "Calisthenics",
//     "Parkour",
//     "Gymnastics",
//     "Animal Flow",
//   ],
//   "Circuit Training": [
//     "Full Body Circuit",
//     "Upper Body Circuit",
//     "Lower Body Circuit",
//     "Core Circuit",
//   ],
//   "Core & Abs": [
//     "Plank Variations",
//     "Ab Wheel",
//     "Medicine Ball Core",
//     "Cable Core",
//   ],
//   "Full Body Workout": [
//     "Compound Movements",
//     "Total Body Strength",
//     "Metabolic Conditioning",
//     "Functional Movement",
//   ],

//   "Hatha Yoga": [
//     "Traditional Hatha",
//     "Restorative Hatha",
//     "Gentle Hatha",
//     "Hatha Flow",
//   ],
//   "Vinyasa Yoga": [
//     "Power Vinyasa",
//     "Slow Flow Vinyasa",
//     "Vinyasa Basics",
//     "Advanced Vinyasa",
//   ],
//   "Power Yoga": [
//     "Ashtanga Inspired",
//     "Fitness Yoga",
//     "Athletic Power Yoga",
//     "Hot Power Yoga",
//   ],
//   "Ashtanga Yoga": [
//     "Primary Series",
//     "Intermediate Series",
//     "Advanced Series",
//     "Mysore Style",
//   ],
//   "Yin Yoga": [
//     "Deep Stretch Yin",
//     "Meridian Yin",
//     "Yin with Meditation",
//     "Restorative Yin",
//   ],
//   "Prenatal Yoga": [
//     "First Trimester",
//     "Second Trimester",
//     "Third Trimester",
//     "Postpartum Prep",
//   ],
//   "Postnatal Yoga": [
//     "Mom & Baby Yoga",
//     "Core Recovery",
//     "Postpartum Strength",
//     "Pelvic Floor Focus",
//   ],
//   Meditation: [
//     "Mindfulness",
//     "Guided Visualization",
//     "Walking Meditation",
//     "Chakra Meditation",
//   ],
//   "Pranayama (Breathing Exercises)": [
//     "Breath of Fire",
//     "Alternate Nostril",
//     "Box Breathing",
//     "Ujjayi",
//   ],

//   "Weight Loss Diet": [
//     "Keto Weight Loss",
//     "Low Carb Plan",
//     "Intermittent Fasting",
//     "Calorie Deficit",
//   ],
//   "Weight Gain Diet": [
//     "High Protein Mass Gainer",
//     "Clean Bulk",
//     "Lean Mass Plan",
//     "Athletic Diet",
//   ],
//   "Keto Diet": [
//     "Standard Keto",
//     "Cyclical Keto",
//     "Targeted Keto",
//     "High Protein Keto",
//   ],
//   "Vegan Diet": [
//     "Whole Food Vegan",
//     "High Protein Vegan",
//     "Vegan Athlete",
//     "Vegan Keto",
//   ],
//   "High Protein Diet": [
//     "Lean Protein Focus",
//     "Protein Cycling",
//     "Protein Timing",
//     "Plant Protein",
//   ],
//   "Balanced Diet Plans": [
//     "Mediterranean",
//     "Dash Diet",
//     "Whole30",
//     "Anti-Inflammatory",
//   ],
//   "Meal Plans": [
//     "Weekly Meal Prep",
//     "Athlete Meal Plan",
//     "Family Meal Plan",
//     "Single Serve Meals",
//   ],
//   "Supplements Guidance": [
//     "Protein Supplements",
//     "Pre/Post Workout",
//     "Vitamins & Minerals",
//     "Performance Enhancers",
//   ],

//   "Fat Loss Program": [
//     "6 Week Shred",
//     "90 Day Transformation",
//     "Belly Fat Blast",
//     "Summer Body",
//   ],
//   "Muscle Building Program": [
//     "Hypertrophy Focus",
//     "Strength & Size",
//     "Lean Bulk",
//     "Athletic Build",
//   ],
//   "Home Workout Program": [
//     "Bodyweight Only",
//     "Minimal Equipment",
//     "Resistance Band Focus",
//     "Dumbbell Home",
//   ],
//   "Beginner Fitness Program": [
//     "Fitness Foundation",
//     "Gym Introduction",
//     "Cardio Base",
//     "Strength Basics",
//   ],
//   "Advanced Training Program": [
//     "Elite Performance",
//     "Competition Prep",
//     "Advanced Hypertrophy",
//     "Peak Conditioning",
//   ],
//   "Transformation Program": [
//     "12 Week Total Body",
//     "Before & After",
//     "Lifestyle Change",
//     "Complete Makeover",
//   ],
//   "Corporate Wellness": [
//     "Office Fitness",
//     "Stress Management",
//     "Team Building",
//     "Health Screening",
//   ],

//   Dumbbells: [
//     "Dumbbell HIIT",
//     "Dumbbell Strength",
//     "Dumbbell Circuit",
//     "Dumbbell Sculpt",
//   ],
//   Barbells: [
//     "Olympic Lifting",
//     "Powerlifting",
//     "Barbell Metcons",
//     "Barbell Accessories",
//   ],
//   "Resistance Bands": [
//     "Band Strength",
//     "Band Mobility",
//     "Band Recovery",
//     "Band Assisted",
//   ],
//   Kettlebells: [
//     "Kettlebell Sport",
//     "Kettlebell Strength",
//     "Kettlebell Cardio",
//     "Kettlebell Flow",
//   ],
//   Treadmills: [
//     "Treadmill Sprints",
//     "Incline Training",
//     "Distance Running",
//     "Treadmill HIIT",
//   ],
//   "Exercise Bikes": [
//     "Spin Class",
//     "HIIT Cycling",
//     "Endurance Cycling",
//     "Recovery Ride",
//   ],
//   "Rowing Machines": [
//     "Rowing Intervals",
//     "Long Distance Row",
//     "Rowing Technique",
//     "Rowing Circuits",
//   ],
//   "Home Gym Equipment": [
//     "Multi-Station Workouts",
//     "Cable Machine",
//     "Smith Machine",
//     "Home Setup",
//   ],

//   "Personal Trainer (In-Gym)": [
//     "1-on-1 Sessions",
//     "Small Group Training",
//     "Technique Coaching",
//     "Program Design",
//   ],
//   "Online Personal Training": [
//     "Virtual Coaching",
//     "App-Based Training",
//     "Video Consultations",
//     "Remote Programming",
//   ],
//   "One-on-One Coaching": [
//     "Specialized Coaching",
//     "Performance Coaching",
//     "Lifestyle Coaching",
//     "Goal Setting",
//   ],
//   "Group Training": [
//     "Small Group PT",
//     "Bootcamp Style",
//     "Team Training",
//     "Buddy System",
//   ],
//   "Customized Workout Plans": [
//     "Periodization",
//     "Sport-Specific",
//     "Injury Prevention",
//     "Goal-Oriented",
//   ],

//   Zumba: ["Zumba Fitness", "Zumba Step", "Aqua Zumba", "Zumba Kids"],
//   Aerobics: [
//     "Step Aerobics",
//     "Dance Aerobics",
//     "Water Aerobics",
//     "Low Impact Aerobics",
//   ],
//   "Dance Fitness": [
//     "Hip Hop Fitness",
//     "Bollywood Dance",
//     "Latin Dance",
//     "Salsa Fitness",
//   ],
//   Boxing: [
//     "Boxing Fitness",
//     "Boxing Technique",
//     "Boxing Conditioning",
//     "Boxing Sparring",
//   ],
//   "MMA Training": ["Striking", "Grappling", "MMA Conditioning", "Self Defense"],
//   Swimming: [
//     "Lap Swimming",
//     "Aqua Fitness",
//     "Swimming Technique",
//     "Water Resistance",
//   ],
//   Cycling: [
//     "Indoor Cycling",
//     "Outdoor Cycling",
//     "Mountain Biking",
//     "Cycling Endurance",
//   ],
//   Running: [
//     "Sprint Training",
//     "Distance Running",
//     "Trail Running",
//     "Running Form",
//   ],

//   Physiotherapy: [
//     "Injury Rehab",
//     "Prevention",
//     "Sports Physio",
//     "Manual Therapy",
//   ],
//   "Stretching & Mobility": [
//     "Dynamic Stretching",
//     "Static Stretching",
//     "Mobility Drills",
//     "Flexibility Training",
//   ],
//   "Injury Recovery": [
//     "Post-Injury Training",
//     "Rehab Exercises",
//     "Return to Sport",
//     "Prevention Strategies",
//   ],
//   "Foam Rolling": [
//     "Full Body Rollout",
//     "Targeted Release",
//     "Recovery Sessions",
//     "Rolling Techniques",
//   ],
//   "Massage Therapy": [
//     "Sports Massage",
//     "Deep Tissue",
//     "Recovery Massage",
//     "Relaxation Massage",
//   ],
//   "Rest & Recovery": [
//     "Active Recovery",
//     "Sleep Optimization",
//     "Stress Management",
//     "Recovery Protocols",
//   ],

//   "Monthly Membership": [
//     "All Access Monthly",
//     "Class Pass Monthly",
//     "Personal Training Package",
//     "Facility Access",
//   ],
//   "Quarterly Membership": [
//     "3 Month Commitment",
//     "Seasonal Pass",
//     "Quarterly Personal Training",
//     "Family Plan",
//   ],
//   "Annual Membership": [
//     "Year Pass",
//     "Annual All Access",
//     "Premium Annual",
//     "Student Annual",
//   ],
//   "Trial Pass": [
//     "1 Week Trial",
//     "Class Pass Trial",
//     "Facility Trial",
//     "Personal Training Trial",
//   ],
//   "Day Pass": [
//     "Single Day Access",
//     "Guest Pass",
//     "Drop-in Class",
//     "Facility Day Pass",
//   ],
//   "Corporate Plans": [
//     "Corporate Wellness",
//     "Team Building",
//     "Employee Fitness",
//     "Corporate Membership",
//   ],

//   "BMI Assessment": [
//     "Body Composition",
//     "Health Metrics",
//     "Progress Tracking",
//     "Goal Setting",
//   ],
//   "Body Fat Analysis": [
//     "DEXA Scan",
//     "Caliper Testing",
//     "Bioimpedance",
//     "Visual Assessment",
//   ],
//   "Fitness Assessment": [
//     "Performance Testing",
//     "Movement Screening",
//     "Fitness Baseline",
//     "Functional Testing",
//   ],
//   "Progress Tracking": [
//     "Photo Progress",
//     "Measurement Tracking",
//     "Performance Metrics",
//     "Goal Achievement",
//   ],
//   "Diet Tracking": [
//     "Calorie Counting",
//     "Macro Tracking",
//     "Meal Logging",
//     "Nutrition Analysis",
//   ],
//   "Workout Logs": [
//     "Training Journal",
//     "Performance Log",
//     "Exercise History",
//     "Progress Charts",
//   ],
// };

// // Credit values per subcategory (1 credit = 100 INR)
// const creditValues = {
//   "Strength Training": 1, // 100 INR = 1 credit
//   "Cardio Training": 1, // 100 INR = 1 credit
//   "Functional Training": 1, // 100 INR = 1 credit
//   "HIIT (High Intensity Interval Training)": 1, // 100 INR = 1 credit
//   CrossFit: 1, // 100 INR = 1 credit
//   "Bodyweight Workouts": 1, // 100 INR = 1 credit
//   "Circuit Training": 1, // 100 INR = 1 credit
//   "Core & Abs": 1, // 100 INR = 1 credit
//   "Full Body Workout": 1, // 100 INR = 1 credit

//   "Hatha Yoga": 2, // 100 INR = 2 credits
//   "Vinyasa Yoga": 2, // 100 INR = 2 credits
//   "Power Yoga": 2, // 100 INR = 2 credits
//   "Ashtanga Yoga": 2, // 100 INR = 2 credits
//   "Yin Yoga": 2, // 100 INR = 2 credits
//   "Prenatal Yoga": 2, // 100 INR = 2 credits
//   "Postnatal Yoga": 2, // 100 INR = 2 credits
//   Meditation: 2, // 100 INR = 2 credits
//   "Pranayama (Breathing Exercises)": 2, // 100 INR = 2 credits

//   "Weight Loss Diet": 3, // 100 INR = 3 credits
//   "Weight Gain Diet": 3, // 100 INR = 3 credits
//   "Keto Diet": 3, // 100 INR = 3 credits
//   "Vegan Diet": 3, // 100 INR = 3 credits
//   "High Protein Diet": 3, // 100 INR = 3 credits
//   "Balanced Diet Plans": 3, // 100 INR = 3 credits
//   "Meal Plans": 3, // 100 INR = 3 credits
//   "Supplements Guidance": 3, // 100 INR = 3 credits

//   "Fat Loss Program": 4, // 100 INR = 4 credits
//   "Muscle Building Program": 4, // 100 INR = 4 credits
//   "Home Workout Program": 4, // 100 INR = 4 credits
//   "Beginner Fitness Program": 4, // 100 INR = 4 credits
//   "Advanced Training Program": 4, // 100 INR = 4 credits
//   "Transformation Program": 4, // 100 INR = 4 credits
//   "Corporate Wellness Program": 4, // 100 INR = 4 credits

//   Dumbbells: 1, // 100 INR = 1 credit
//   Barbells: 1, // 100 INR = 1 credit
//   "Resistance Bands": 1, // 100 INR = 1 credit
//   Kettlebells: 1, // 100 INR = 1 credit
//   Treadmills: 1, // 100 INR = 1 credit
//   "Exercise Bikes": 1, // 100 INR = 1 credit
//   "Rowing Machines": 1, // 100 INR = 1 credit
//   "Home Gym Equipment": 1, // 100 INR = 1 credit

//   "Personal Trainer (In-Gym)": 5, // 100 INR = 5 credits
//   "Online Personal Training": 5, // 100 INR = 5 credits
//   "One-on-One Coaching": 5, // 100 INR = 5 credits
//   "Group Training": 5, // 100 INR = 5 credits
//   "Customized Workout Plans": 5, // 100 INR = 5 credits

//   Zumba: 2, // 100 INR = 2 credits
//   Aerobics: 2, // 100 INR = 2 credits
//   "Dance Fitness": 2, // 100 INR = 2 credits
//   Boxing: 2, // 100 INR = 2 credits
//   "MMA Training": 2, // 100 INR = 2 credits
//   Swimming: 2, // 100 INR = 2 credits
//   Cycling: 2, // 100 INR = 2 credits
//   Running: 2, // 100 INR = 2 credits

//   Physiotherapy: 5, // 100 INR = 5 credits
//   "Stretching & Mobility": 2, // 100 INR = 2 credits
//   "Injury Recovery": 5, // 100 INR = 5 credits
//   "Foam Rolling": 1, // 100 INR = 1 credit
//   "Massage Therapy": 3, // 100 INR = 3 credits
//   "Rest & Recovery Programs": 2, // 100 INR = 2 credits

//   "Monthly Membership": 10, // 100 INR = 10 credits
//   "Quarterly Membership": 10, // 100 INR = 10 credits
//   "Annual Membership": 10, // 100 INR = 10 credits
//   "Trial Pass": 1, // 100 INR = 1 credit
//   "Day Pass": 1, // 100 INR = 1 credit
//   "Corporate Plans": 10, // 100 INR = 10 credits

//   "BMI Assessment": 1, // 100 INR = 1 credit
//   "Body Fat Analysis": 1, // 100 INR = 1 credit
//   "Fitness Assessment": 1, // 100 INR = 1 credit
//   "Progress Tracking": 1, // 100 INR = 1 credit
//   "Diet Tracking": 1, // 100 INR = 1 credit
//   "Workout Logs": 1, // 100 INR = 1 credit
// };

// // ----------------------
// // FITNESS MASTER GENERATOR
// // ----------------------

// // const generateFitnessMasters = (): FitnessMaster[] => {
// //   const fitnessMasters: FitnessMaster[] = [];

// //   for (let i = 1; i <= 50; i++) {
// //     const category = categories[Math.floor(Math.random() * categories.length)];
// //     const subCategoryList = subCategories[category] || [];
// //     const subCategory =
// //       subCategoryList[Math.floor(Math.random() * subCategoryList.length)];
// //     const nameList = fitnessNames[subCategory] || ["Fitness Program"];
// //     const name = nameList[Math.floor(Math.random() * nameList.length)];
// //     const seed = Math.random().toString(36).substring(7);

// //     // Get credit value for this subcategory
// //     const creditValue = creditValues[subCategory] || 1;

// //     // Generate 1-2 pricing options for each fitness master
// //     const pricingCount = Math.floor(Math.random() * 2) + 1;
// //     const pricings: FitnessPricing[] = [];

// //     for (let j = 0; j < pricingCount; j++) {
// //       const trainerPrice = Math.floor(Math.random() * 1000) + 200;
// //       const salePrice = Math.floor(trainerPrice * (1.2 + Math.random() * 0.8));
// //       const offerPercentage = Math.floor(Math.random() * 30);

// //       // Calculate app values
// //       const appSalePrice = salePrice - trainerPrice;
// //       const appPercentage =
// //         Math.floor((appSalePrice / salePrice) * 100) - offerPercentage;
// //       const appAmount = Math.floor((appPercentage / 100) * salePrice);

// //       // Calculate credits based on price and credit value
// //       const credits = Math.floor(salePrice / 100) * creditValue;

// //       pricings.push({
// //         id: `${i}-${j}`,
// //         category,
// //         subCategory,
// //         trainerPrice,
// //         salePrice,
// //         offerPercentage,
// //         appSalePrice,
// //         appPercentage,
// //         appAmount,
// //         cgst: 0,
// //         sgst: 0,
// //         credits,
// //         status: Math.random() > 0.3,
// //       });
// //     }

// //     fitnessMasters.push({
// //       id: `fitness-${i}`,
// //       image: `https://picsum.photos/seed/${seed}/300/300.jpg`,
// //       name: `${name} ${i}`,
// //       description: `Professional ${name} program with expert trainers and personalized attention.`,
// //       category,
// //       subCategory,
// //       credits: creditValue,
// //       status: Math.random() > 0.3 ? "active" : "inactive",
// //       createdAt: new Date().toISOString(),
// //       updatedAt: new Date().toISOString(),
// //       pricings,
// //     });
// //   }

// //   return fitnessMasters;
// // };
// const generateFitnessMasters = (): FitnessMaster[] => {
//   const fitnessMasters: FitnessMaster[] = [];

//   for (let i = 1; i <= 50; i++) {
//     const category = categories[Math.floor(Math.random() * categories.length)];
//     const subCategoryList = subCategories[category] || [];
//     const subCategory =
//       subCategoryList[Math.floor(Math.random() * subCategoryList.length)];
//     const nameList = fitnessNames[subCategory] || ["Fitness Program"];
//     const name = nameList[Math.floor(Math.random() * nameList.length)];
//     const seed = Math.random().toString(36).substring(7);

//     // Get credit value for this subcategory
//     const creditValue = creditValues[subCategory] || 1;

//     // Generate 1-2 pricing options for each fitness master
//     const pricingCount = Math.floor(Math.random() * 2) + 1;
//     const pricings: FitnessPricing[] = [];

//     for (let j = 0; j < pricingCount; j++) {
//       const trainerPrice = Math.floor(Math.random() * 1000) + 200;
//       const salePrice = Math.floor(trainerPrice * (1.2 + Math.random() * 0.8));
//       const offerPercentage = Math.floor(Math.random() * 30);

//       // Calculate app values
//       const appSalePrice = salePrice - trainerPrice;
//       const appPercentage =
//         Math.floor((appSalePrice / salePrice) * 100) - offerPercentage;
//       const appAmount = Math.floor((appPercentage / 100) * salePrice);

//       // Calculate credits based on price and credit value
//       const credits = Math.floor(salePrice / 100) * creditValue;

//       pricings.push({
//         id: `${i}-${j}`,
//         category,
//         subCategory,
//         trainerPrice,
//         salePrice,
//         offerPercentage,
//         appSalePrice,
//         appPercentage,
//         appAmount,
//         cgst: 0,
//         sgst: 0,
//         credits,
//         status: Math.random() > 0.3,
//       });
//     }

//     // Generate random credit value between 50, 100, and 200
//     const creditValuesOptions = [50, 100, 200];
//     const randomCreditValue =
//       creditValuesOptions[
//         Math.floor(Math.random() * creditValuesOptions.length)
//       ];

//     // Calculate credits based on credit value
//     let credits = 1;
//     if (randomCreditValue === 100) credits = 1;
//     else if (randomCreditValue === 200) credits = 3;

//     fitnessMasters.push({
//       id: `fitness-${i}`,
//       image: `https://picsum.photos/seed/${seed}/300/300.jpg`,
//       // name: `${name} ${i}`, // Remove this field
//       // description: `Professional ${name} program with expert trainers and personalized attention.`, // Remove this field
//       category,
//       subCategory,
//       credits,
//       creditValue: randomCreditValue, // Add credit value
//       status: Math.random() > 0.3 ? "active" : "inactive",
//       createdAt: new Date().toISOString(),
//       updatedAt: new Date().toISOString(),
//       pricings,
//     });
//   }

//   return fitnessMasters;
// };

// // ... (keep the rest

// // ----------------------
// // ASYNC THUNKS
// // ----------------------

// export const fetchFitnessMasters = createAsyncThunk(
//   "fitnessMasters/fetchFitnessMasters",
//   async () => {
//     await new Promise((resolve) => setTimeout(resolve, 500));
//     return generateFitnessMasters();
//   }
// );

// // ----------------------
// // INITIAL STATE
// // ----------------------

// const initialState: FitnessMasterState = {
//   fitnessMasters: [],
//   status: "idle",
//   error: null,
// };

// // ----------------------
// // SLICE
// // ----------------------

// const fitnessMasterSlice = createSlice({
//   name: "fitnessMasters",
//   initialState,
//   reducers: {
//     addFitnessMaster: (
//       state,
//       action: PayloadAction<
//         Omit<FitnessMaster, "id" | "createdAt" | "updatedAt">
//       >
//     ) => {
//       state.fitnessMasters.unshift({
//         ...action.payload,
//         id: Date.now().toString(),
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//       });
//     },
//     editFitnessMaster: (state, action: PayloadAction<FitnessMaster>) => {
//       const index = state.fitnessMasters.findIndex(
//         (f) => f.id === action.payload.id
//       );
//       if (index !== -1) {
//         state.fitnessMasters[index] = {
//           ...action.payload,
//           updatedAt: new Date().toISOString(),
//         };
//       }
//     },
//     deleteFitnessMaster: (state, action: PayloadAction<string>) => {
//       state.fitnessMasters = state.fitnessMasters.filter(
//         (f) => f.id !== action.payload
//       );
//     },
//     // Pricing-specific actions
//     addPricing: (
//       state,
//       action: PayloadAction<{
//         fitnessMasterId: string;
//         pricing: Omit<FitnessPricing, "id">;
//       }>
//     ) => {
//       const fitnessMaster = state.fitnessMasters.find(
//         (f) => f.id === action.payload.fitnessMasterId
//       );
//       if (fitnessMaster) {
//         fitnessMaster.pricings.push({
//           ...action.payload.pricing,
//           id: `${fitnessMaster.id}-${Date.now()}`,
//         });
//         fitnessMaster.updatedAt = new Date().toISOString();
//       }
//     },
//     updatePricing: (
//       state,
//       action: PayloadAction<{
//         fitnessMasterId: string;
//         pricingId: string;
//         pricing: FitnessPricing;
//       }>
//     ) => {
//       const fitnessMaster = state.fitnessMasters.find(
//         (f) => f.id === action.payload.fitnessMasterId
//       );
//       if (fitnessMaster) {
//         const pricingIndex = fitnessMaster.pricings.findIndex(
//           (p) => p.id === action.payload.pricingId
//         );
//         if (pricingIndex !== -1) {
//           fitnessMaster.pricings[pricingIndex] = action.payload.pricing;
//           fitnessMaster.updatedAt = new Date().toISOString();
//         }
//       }
//     },
//     deletePricing: (
//       state,
//       action: PayloadAction<{ fitnessMasterId: string; pricingId: string }>
//     ) => {
//       const fitnessMaster = state.fitnessMasters.find(
//         (f) => f.id === action.payload.fitnessMasterId
//       );
//       if (fitnessMaster) {
//         fitnessMaster.pricings = fitnessMaster.pricings.filter(
//           (p) => p.id !== action.payload.pricingId
//         );
//         fitnessMaster.updatedAt = new Date().toISOString();
//       }
//     },
//     togglePricingStatus: (
//       state,
//       action: PayloadAction<{ fitnessMasterId: string; pricingId: string }>
//     ) => {
//       const fitnessMaster = state.fitnessMasters.find(
//         (f) => f.id === action.payload.fitnessMasterId
//       );
//       if (fitnessMaster) {
//         const pricing = fitnessMaster.pricings.find(
//           (p) => p.id === action.payload.pricingId
//         );
//         if (pricing) {
//           pricing.status = !pricing.status;
//           fitnessMaster.updatedAt = new Date().toISOString();
//         }
//       }
//     },
//     toggleFitnessMasterStatus: (state, action: PayloadAction<string>) => {
//       const fitnessMaster = state.fitnessMasters.find(
//         (f) => f.id === action.payload
//       );
//       if (fitnessMaster) {
//         fitnessMaster.status =
//           fitnessMaster.status === "active" ? "inactive" : "active";
//         fitnessMaster.updatedAt = new Date().toISOString();
//       }
//     },
//   },

//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchFitnessMasters.pending, (state) => {
//         state.status = "loading";
//       })
//       .addCase(fetchFitnessMasters.fulfilled, (state, action) => {
//         state.status = "succeeded";
//         state.fitnessMasters = action.payload;
//       })
//       .addCase(fetchFitnessMasters.rejected, (state, action) => {
//         state.status = "failed";
//         state.error = action.error.message || "Failed to fetch fitness masters";
//       });
//   },
// });

// export const {
//   addFitnessMaster,
//   editFitnessMaster,
//   deleteFitnessMaster,
//   addPricing,
//   updatePricing,
//   deletePricing,
//   togglePricingStatus,
//   toggleFitnessMasterStatus,
// } = fitnessMasterSlice.actions;

// export default fitnessMasterSlice.reducer;

// src/modules/fitness/fitnessMasterSlice.ts
import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";

export interface FitnessPricing {
  id: string;
  category: string;
  subCategory: string;
  trainerPrice: number;
  salePrice: number;
  offerPercentage: number;
  cgst: number;
  sgst: number;
  appPercentage: number;
  appAmount: number;
  credits: number; // Number of credits for this service
  status: boolean;
}

export interface FitnessMaster {
  id: string;
  image: string; // Will store base64 string or URL
  category: string;
  subCategory: string;
  credits: number; // Required field
  creditValue: number; // Required field
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
  pricings: FitnessPricing[]; // Add pricings array
}

interface FitnessMasterState {
  fitnessMasters: FitnessMaster[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

// ----------------------
// FIXED CATEGORY MAPPING
// ----------------------

const categories = [
  "Workouts",
  "Yoga & Mindfulness",
  "Diet & Nutrition",
  "Fitness Programs",
  "Gym & Equipment",
  "Personal Training",
  "Sports & Activities",
  "Health & Recovery",
  "Memberships & Plans",
  "Tracking & Assessments",
];

const subCategories = {
  Workouts: [
    "Strength Training",
    "Cardio Training",
    "Functional Training",
    "HIIT (High Intensity Interval Training)",
    "CrossFit",
    "Bodyweight Workouts",
    "Circuit Training",
    "Core & Abs",
    "Full Body Workout",
  ],
  "Yoga & Mindfulness": [
    "Hatha Yoga",
    "Vinyasa Yoga",
    "Power Yoga",
    "Ashtanga Yoga",
    "Yin Yoga",
    "Prenatal Yoga",
    "Postnatal Yoga",
    "Meditation",
    "Pranayama (Breathing Exercises)",
  ],
  "Diet & Nutrition": [
    "Weight Loss Diet",
    "Weight Gain Diet",
    "Keto Diet",
    "Vegan Diet",
    "High Protein Diet",
    "Balanced Diet Plans",
    "Meal Plans",
    "Supplements Guidance",
  ],
  "Fitness Programs": [
    "Fat Loss Program",
    "Muscle Building Program",
    "Home Workout Program",
    "Beginner Fitness Program",
    "Advanced Training Program",
    "Transformation Program",
    "Corporate Wellness Program",
  ],
  "Gym & Equipment": [
    "Dumbbells",
    "Barbells",
    "Resistance Bands",
    "Kettlebells",
    "Treadmills",
    "Exercise Bikes",
    "Rowing Machines",
    "Home Gym Equipment",
  ],
  "Personal Training": [
    "Personal Trainer (In-Gym)",
    "Online Personal Training",
    "One-on-One Coaching",
    "Group Training",
    "Customized Workout Plans",
  ],
  "Sports & Activities": [
    "Zumba",
    "Aerobics",
    "Dance Fitness",
    "Boxing",
    "MMA Training",
    "Swimming",
    "Cycling",
    "Running",
  ],
  "Health & Recovery": [
    "Physiotherapy",
    "Stretching & Mobility",
    "Injury Recovery",
    "Foam Rolling",
    "Massage Therapy",
    "Rest & Recovery Programs",
  ],
  "Memberships & Plans": [
    "Monthly Membership",
    "Quarterly Membership",
    "Annual Membership",
    "Trial Pass",
    "Day Pass",
    "Corporate Plans",
  ],
  "Tracking & Assessments": [
    "BMI Assessment",
    "Body Fat Analysis",
    "Fitness Assessment",
    "Progress Tracking",
    "Diet Tracking",
    "Workout Logs",
  ],
};

const fitnessNames = {
  "Strength Training": [
    "Powerlifting",
    "Bodybuilding",
    "Olympic Lifting",
    "Resistance Training",
  ],
  "Cardio Training": [
    "Treadmill Running",
    "Elliptical Training",
    "Cycling",
    "Rowing",
  ],
  "Functional Training": [
    "TRX",
    "Kettlebell Workouts",
    "Medicine Ball",
    "Battle Ropes",
  ],
  "HIIT (High Intensity Interval Training)": [
    "Tabata",
    "CrossFit HIIT",
    "Circuit HIIT",
    "Bodyweight HIIT",
  ],
  CrossFit: [
    "WOD",
    "CrossFit Games Prep",
    "CrossFit Endurance",
    "CrossFit Gymnastics",
  ],
  "Bodyweight Workouts": [
    "Calisthenics",
    "Parkour",
    "Gymnastics",
    "Animal Flow",
  ],
  "Circuit Training": [
    "Full Body Circuit",
    "Upper Body Circuit",
    "Lower Body Circuit",
    "Core Circuit",
  ],
  "Core & Abs": [
    "Plank Variations",
    "Ab Wheel",
    "Medicine Ball Core",
    "Cable Core",
  ],
  "Full Body Workout": [
    "Compound Movements",
    "Total Body Strength",
    "Metabolic Conditioning",
    "Functional Movement",
  ],

  "Hatha Yoga": [
    "Traditional Hatha",
    "Restorative Hatha",
    "Gentle Hatha",
    "Hatha Flow",
  ],
  "Vinyasa Yoga": [
    "Power Vinyasa",
    "Slow Flow Vinyasa",
    "Vinyasa Basics",
    "Advanced Vinyasa",
  ],
  "Power Yoga": [
    "Ashtanga Inspired",
    "Fitness Yoga",
    "Athletic Power Yoga",
    "Hot Power Yoga",
  ],
  "Ashtanga Yoga": [
    "Primary Series",
    "Intermediate Series",
    "Advanced Series",
    "Mysore Style",
  ],
  "Yin Yoga": [
    "Deep Stretch Yin",
    "Meridian Yin",
    "Yin with Meditation",
    "Restorative Yin",
  ],
  "Prenatal Yoga": [
    "First Trimester",
    "Second Trimester",
    "Third Trimester",
    "Postpartum Prep",
  ],
  "Postnatal Yoga": [
    "Mom & Baby Yoga",
    "Core Recovery",
    "Postpartum Strength",
    "Pelvic Floor Focus",
  ],
  Meditation: [
    "Mindfulness",
    "Guided Visualization",
    "Walking Meditation",
    "Chakra Meditation",
  ],
  "Pranayama (Breathing Exercises)": [
    "Breath of Fire",
    "Alternate Nostril",
    "Box Breathing",
    "Ujjayi",
  ],

  "Weight Loss Diet": [
    "Keto Weight Loss",
    "Low Carb Plan",
    "Intermittent Fasting",
    "Calorie Deficit",
  ],
  "Weight Gain Diet": [
    "High Protein Mass Gainer",
    "Clean Bulk",
    "Lean Mass Plan",
    "Athletic Diet",
  ],
  "Keto Diet": [
    "Standard Keto",
    "Cyclical Keto",
    "Targeted Keto",
    "High Protein Keto",
  ],
  "Vegan Diet": [
    "Whole Food Vegan",
    "High Protein Vegan",
    "Vegan Athlete",
    "Vegan Keto",
  ],
  "High Protein Diet": [
    "Lean Protein Focus",
    "Protein Cycling",
    "Protein Timing",
    "Plant Protein",
  ],
  "Balanced Diet Plans": [
    "Mediterranean",
    "Dash Diet",
    "Whole30",
    "Anti-Inflammatory",
  ],
  "Meal Plans": [
    "Weekly Meal Prep",
    "Athlete Meal Plan",
    "Family Meal Plan",
    "Single Serve Meals",
  ],
  "Supplements Guidance": [
    "Protein Supplements",
    "Pre/Post Workout",
    "Vitamins & Minerals",
    "Performance Enhancers",
  ],

  "Fat Loss Program": [
    "6 Week Shred",
    "90 Day Transformation",
    "Belly Fat Blast",
    "Summer Body",
  ],
  "Muscle Building Program": [
    "Hypertrophy Focus",
    "Strength & Size",
    "Lean Bulk",
    "Athletic Build",
  ],
  "Home Workout Program": [
    "Bodyweight Only",
    "Minimal Equipment",
    "Resistance Band Focus",
    "Dumbbell Home",
  ],
  "Beginner Fitness Program": [
    "Fitness Foundation",
    "Gym Introduction",
    "Cardio Base",
    "Strength Basics",
  ],
  "Advanced Training Program": [
    "Elite Performance",
    "Competition Prep",
    "Advanced Hypertrophy",
    "Peak Conditioning",
  ],
  "Transformation Program": [
    "12 Week Total Body",
    "Before & After",
    "Lifestyle Change",
    "Complete Makeover",
  ],
  "Corporate Wellness": [
    "Office Fitness",
    "Stress Management",
    "Team Building",
    "Health Screening",
  ],

  Dumbbells: [
    "Dumbbell HIIT",
    "Dumbbell Strength",
    "Dumbbell Circuit",
    "Dumbbell Sculpt",
  ],
  Barbells: [
    "Olympic Lifting",
    "Powerlifting",
    "Barbell Metcons",
    "Barbell Accessories",
  ],
  "Resistance Bands": [
    "Band Strength",
    "Band Mobility",
    "Band Recovery",
    "Band Assisted",
  ],
  Kettlebells: [
    "Kettlebell Sport",
    "Kettlebell Strength",
    "Kettlebell Cardio",
    "Kettlebell Flow",
  ],
  Treadmills: [
    "Treadmill Sprints",
    "Incline Training",
    "Distance Running",
    "Treadmill HIIT",
  ],
  "Exercise Bikes": [
    "Spin Class",
    "HIIT Cycling",
    "Endurance Cycling",
    "Recovery Ride",
  ],
  "Rowing Machines": [
    "Rowing Intervals",
    "Long Distance Row",
    "Rowing Technique",
    "Rowing Circuits",
  ],
  "Home Gym Equipment": [
    "Multi-Station Workouts",
    "Cable Machine",
    "Smith Machine",
    "Home Setup",
  ],

  "Personal Trainer (In-Gym)": [
    "1-on-1 Sessions",
    "Small Group Training",
    "Technique Coaching",
    "Program Design",
  ],
  "Online Personal Training": [
    "Virtual Coaching",
    "App-Based Training",
    "Video Consultations",
    "Remote Programming",
  ],
  "One-on-One Coaching": [
    "Specialized Coaching",
    "Performance Coaching",
    "Lifestyle Coaching",
    "Goal Setting",
  ],
  "Group Training": [
    "Small Group PT",
    "Bootcamp Style",
    "Team Training",
    "Buddy System",
  ],
  "Customized Workout Plans": [
    "Periodization",
    "Sport-Specific",
    "Injury Prevention",
    "Goal-Oriented",
  ],

  Zumba: ["Zumba Fitness", "Zumba Step", "Aqua Zumba", "Zumba Kids"],
  Aerobics: [
    "Step Aerobics",
    "Dance Aerobics",
    "Water Aerobics",
    "Low Impact Aerobics",
  ],
  "Dance Fitness": [
    "Hip Hop Fitness",
    "Bollywood Dance",
    "Latin Dance",
    "Salsa Fitness",
  ],
  Boxing: [
    "Boxing Fitness",
    "Boxing Technique",
    "Boxing Conditioning",
    "Boxing Sparring",
  ],
  "MMA Training": ["Striking", "Grappling", "MMA Conditioning", "Self Defense"],
  Swimming: [
    "Lap Swimming",
    "Aqua Fitness",
    "Swimming Technique",
    "Water Resistance",
  ],
  Cycling: [
    "Indoor Cycling",
    "Outdoor Cycling",
    "Mountain Biking",
    "Cycling Endurance",
  ],
  Running: [
    "Sprint Training",
    "Distance Running",
    "Trail Running",
    "Running Form",
  ],

  Physiotherapy: [
    "Injury Rehab",
    "Prevention",
    "Sports Physio",
    "Manual Therapy",
  ],
  "Stretching & Mobility": [
    "Dynamic Stretching",
    "Static Stretching",
    "Mobility Drills",
    "Flexibility Training",
  ],
  "Injury Recovery": [
    "Post-Injury Training",
    "Rehab Exercises",
    "Return to Sport",
    "Prevention Strategies",
  ],
  "Foam Rolling": [
    "Full Body Rollout",
    "Targeted Release",
    "Recovery Sessions",
    "Rolling Techniques",
  ],
  "Massage Therapy": [
    "Sports Massage",
    "Deep Tissue",
    "Recovery Massage",
    "Relaxation Massage",
  ],
  "Rest & Recovery": [
    "Active Recovery",
    "Sleep Optimization",
    "Stress Management",
    "Recovery Protocols",
  ],

  "Monthly Membership": [
    "All Access Monthly",
    "Class Pass Monthly",
    "Personal Training Package",
    "Facility Access",
  ],
  "Quarterly Membership": [
    "3 Month Commitment",
    "Seasonal Pass",
    "Quarterly Personal Training",
    "Family Plan",
  ],
  "Annual Membership": [
    "Year Pass",
    "Annual All Access",
    "Premium Annual",
    "Student Annual",
  ],
  "Trial Pass": [
    "1 Week Trial",
    "Class Pass Trial",
    "Facility Trial",
    "Personal Training Trial",
  ],
  "Day Pass": [
    "Single Day Access",
    "Guest Pass",
    "Drop-in Class",
    "Facility Day Pass",
  ],
  "Corporate Plans": [
    "Corporate Wellness",
    "Team Building",
    "Employee Fitness",
    "Corporate Membership",
  ],

  "BMI Assessment": [
    "Body Composition",
    "Health Metrics",
    "Progress Tracking",
    "Goal Setting",
  ],
  "Body Fat Analysis": [
    "DEXA Scan",
    "Caliper Testing",
    "Bioimpedance",
    "Visual Assessment",
  ],
  "Fitness Assessment": [
    "Performance Testing",
    "Movement Screening",
    "Fitness Baseline",
    "Functional Testing",
  ],
  "Progress Tracking": [
    "Photo Progress",
    "Measurement Tracking",
    "Performance Metrics",
    "Goal Achievement",
  ],
  "Diet Tracking": [
    "Calorie Counting",
    "Macro Tracking",
    "Meal Logging",
    "Nutrition Analysis",
  ],
  "Workout Logs": [
    "Training Journal",
    "Performance Log",
    "Exercise History",
    "Progress Charts",
  ],
};

// ----------------------
// FITNESS MASTER GENERATOR
// ----------------------

const generateFitnessMasters = (): FitnessMaster[] => {
  const fitnessMasters: FitnessMaster[] = [];

  for (let i = 1; i <= 50; i++) {
    const category = categories[Math.floor(Math.random() * categories.length)];
    const subCategoryList = subCategories[category] || [];
    const subCategory =
      subCategoryList[Math.floor(Math.random() * subCategoryList.length)];
    const nameList = fitnessNames[subCategory] || ["Fitness Program"];
    const name = nameList[Math.floor(Math.random() * nameList.length)];
    const seed = Math.random().toString(36).substring(7);

    // Generate random credit value between 50, 100, and 200
    const creditValuesOptions = [50, 100, 200];
    const randomCreditValue =
      creditValuesOptions[
        Math.floor(Math.random() * creditValuesOptions.length)
      ];

    // Generate 1-2 pricing options for each fitness master
    const pricingCount = Math.floor(Math.random() * 2) + 1;
    const pricings: FitnessPricing[] = [];

    for (let j = 0; j < pricingCount; j++) {
      const trainerPrice = Math.floor(Math.random() * 1000) + 200;
      const salePrice = Math.floor(trainerPrice * (1.2 + Math.random() * 0.8));
      const offerPercentage = Math.floor(Math.random() * 30);

      // Calculate app values
      const appSalePrice = salePrice - trainerPrice;
      const appPercentage =
        Math.floor((appSalePrice / salePrice) * 100) - offerPercentage;
      const appAmount = Math.floor((appPercentage / 100) * salePrice);

      // Calculate credits based on price and credit value
      const credits = Math.ceil(salePrice / randomCreditValue);

      pricings.push({
        id: `${i}-${j}`,
        category,
        subCategory,
        trainerPrice,
        salePrice,
        offerPercentage,
        appPercentage,
        appAmount,
        cgst: 0,
        sgst: 0,
        credits,
        status: Math.random() > 0.3,
      });
    }

    // Calculate credits based on credit value
    let credits = 1;
    if (randomCreditValue === 100) credits = 1;
    else if (randomCreditValue === 200) credits = 3;

    fitnessMasters.push({
      id: `fitness-${i}`,
      image: `https://picsum.photos/seed/${seed}/300/300.jpg`,
      category,
      subCategory,
      credits,
      creditValue: randomCreditValue,
      status: Math.random() > 0.3 ? "active" : "inactive",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      pricings,
    });
  }

  return fitnessMasters;
};

// ----------------------
// ASYNC THUNKS
// ----------------------

export const fetchFitnessMasters = createAsyncThunk(
  "fitnessMasters/fetchFitnessMasters",
  async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return generateFitnessMasters();
  }
);

// ----------------------
// INITIAL STATE
// ----------------------

const initialState: FitnessMasterState = {
  fitnessMasters: [],
  status: "idle",
  error: null,
};

// ----------------------
// SLICE
// ----------------------

const fitnessMasterSlice = createSlice({
  name: "fitnessMasters",
  initialState,
  reducers: {
    addFitnessMaster: (
      state,
      action: PayloadAction<
        Omit<FitnessMaster, "id" | "createdAt" | "updatedAt">
      >
    ) => {
      state.fitnessMasters.unshift({
        ...action.payload,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    },
    editFitnessMaster: (state, action: PayloadAction<FitnessMaster>) => {
      const index = state.fitnessMasters.findIndex(
        (f) => f.id === action.payload.id
      );
      if (index !== -1) {
        state.fitnessMasters[index] = {
          ...action.payload,
          updatedAt: new Date().toISOString(),
        };
      }
    },
    deleteFitnessMaster: (state, action: PayloadAction<string>) => {
      state.fitnessMasters = state.fitnessMasters.filter(
        (f) => f.id !== action.payload
      );
    },
    // Pricing-specific actions
    addPricing: (
      state,
      action: PayloadAction<{
        fitnessMasterId: string;
        pricing: Omit<FitnessPricing, "id">;
      }>
    ) => {
      const fitnessMaster = state.fitnessMasters.find(
        (f) => f.id === action.payload.fitnessMasterId
      );
      if (fitnessMaster) {
        fitnessMaster.pricings.push({
          ...action.payload.pricing,
          id: `${fitnessMaster.id}-${Date.now()}`,
        });
        fitnessMaster.updatedAt = new Date().toISOString();
      }
    },
    updatePricing: (
      state,
      action: PayloadAction<{
        fitnessMasterId: string;
        pricingId: string;
        pricing: FitnessPricing;
      }>
    ) => {
      const fitnessMaster = state.fitnessMasters.find(
        (f) => f.id === action.payload.fitnessMasterId
      );
      if (fitnessMaster) {
        const pricingIndex = fitnessMaster.pricings.findIndex(
          (p) => p.id === action.payload.pricingId
        );
        if (pricingIndex !== -1) {
          fitnessMaster.pricings[pricingIndex] = action.payload.pricing;
          fitnessMaster.updatedAt = new Date().toISOString();
        }
      }
    },
    deletePricing: (
      state,
      action: PayloadAction<{ fitnessMasterId: string; pricingId: string }>
    ) => {
      const fitnessMaster = state.fitnessMasters.find(
        (f) => f.id === action.payload.fitnessMasterId
      );
      if (fitnessMaster) {
        fitnessMaster.pricings = fitnessMaster.pricings.filter(
          (p) => p.id !== action.payload.pricingId
        );
        fitnessMaster.updatedAt = new Date().toISOString();
      }
    },
    togglePricingStatus: (
      state,
      action: PayloadAction<{ fitnessMasterId: string; pricingId: string }>
    ) => {
      const fitnessMaster = state.fitnessMasters.find(
        (f) => f.id === action.payload.fitnessMasterId
      );
      if (fitnessMaster) {
        const pricing = fitnessMaster.pricings.find(
          (p) => p.id === action.payload.pricingId
        );
        if (pricing) {
          pricing.status = !pricing.status;
          fitnessMaster.updatedAt = new Date().toISOString();
        }
      }
    },
    toggleFitnessMasterStatus: (state, action: PayloadAction<string>) => {
      const fitnessMaster = state.fitnessMasters.find(
        (f) => f.id === action.payload
      );
      if (fitnessMaster) {
        fitnessMaster.status =
          fitnessMaster.status === "active" ? "inactive" : "active";
        fitnessMaster.updatedAt = new Date().toISOString();
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchFitnessMasters.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchFitnessMasters.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.fitnessMasters = action.payload;
      })
      .addCase(fetchFitnessMasters.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Failed to fetch fitness masters";
      });
  },
});

export const {
  addFitnessMaster,
  editFitnessMaster,
  deleteFitnessMaster,
  addPricing,
  updatePricing,
  deletePricing,
  togglePricingStatus,
  toggleFitnessMasterStatus,
} = fitnessMasterSlice.actions;

export default fitnessMasterSlice.reducer;
