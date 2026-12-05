import type { ImageMetadata } from "astro";
import michaelCesaroni from "../assets/team/michael-cesaroni.jpg";
import rayMorris from "../assets/team/ray-morris.jpg";

export interface Leader {
  id: string;
  heading: string;
  name: string;
  title: string;
  jobTitle: string;
  /** When true, this person is linked as founder of the sitewide organization schema. */
  founder: boolean;
  image: ImageMetadata;
  imageAlt: string;
  bio: string[];
}

// About page leadership cards. Add an entry here to show another leader.
export const leaders: Leader[] = [
  {
    id: "michael-cesaroni",
    heading: "Meet Michael Cesaroni",
    name: "Michael Cesaroni",
    title: "President & Owner | Horizon HVAC",
    jobTitle: "President & Owner",
    founder: true,
    image: michaelCesaroni,
    imageAlt: "Michael Cesaroni, President & Owner of Horizon HVAC",
    bio: [
      "Michael Cesaroni is an entrepreneur, business leader, and the President and Owner of Horizon HVAC, a rapidly growing heating and cooling company proudly serving all of Rhode Island.",
      "With a passion for the skilled trades and a commitment to doing business the right way, Michael has built Horizon HVAC from the ground up into a multimillion-dollar company. His success is rooted in hard work, determination, and a simple philosophy: People Over Profits.",
      "Michael believes that building a successful company goes beyond installing heating and cooling systems. It’s about building relationships, earning trust, creating opportunities for employees, and delivering an exceptional customer experience.",
      "As a hands-on leader, Michael remains committed to developing his team, investing in the next generation of skilled tradespeople, and raising the standard of professionalism in the HVAC industry.",
      "Beyond Horizon HVAC, Michael is a husband, father, entrepreneur, and mentor who uses his personal journey and business experience to inspire others to overcome adversity and achieve their goals.",
      "His mission is simple: Build a company that customers trust, employees are proud to work for, and the community can depend on.",
    ],
  },
  {
    id: "ray-morris",
    heading: "Meet Ray Morris",
    name: "Ray Morris",
    title: "CEO & Project Manager | Horizon HVAC",
    jobTitle: "CEO & Project Manager",
    founder: false,
    image: rayMorris,
    imageAlt: "Ray Morris, CEO & Project Manager of Horizon HVAC",
    bio: [
      "Ray Morris is the CEO and Project Manager of Horizon HVAC, and one of the sharpest minds in the trade. With more than 30 years in the heating and cooling industry, Ray has seen it all, and he brings that hard-earned knowledge to every project Horizon takes on.",
      "Ray leads Horizon's projects from start to finish, making sure every job is planned right, built right, and finished right. His expertise and discipline set the standard for how our team works: no shortcuts, attention to every detail, and pride in the finished product.",
      "For Ray, experience isn't just about years on the job. It's about passing that knowledge on, holding the team to a high standard, and making sure every customer gets work they can count on for years to come.",
    ],
  },
];
