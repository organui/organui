import { heartModel } from "@workspace/registry/heart"
import { lungsModel } from "@workspace/registry/lungs"
import { OrganTour, type Tour } from "@workspace/registry/organ-tour"

// Following blood through the heart and lungs and back, with a question at the
// end of each chapter to show what to explain again.
const bloodThroughTheHeart: Tour = {
  name: "How blood moves through your heart",
  chapters: [
    {
      id: "in",
      label: "Into the heart",
      model: heartModel,
      span: 120,
      captions: [
        {
          text: "Your heart is a muscle about the size of your fist. It is two pumps side by side, one for your lungs and one for the rest of your body.",
          view: "Anterior",
        },
        {
          text: "Blood that has given up its oxygen comes back from your head and arms through this large vein. A second one brings it back from below.",
          structureId: "superior-vena-cava",
        },
        {
          text: "It collects here, in the right atrium.",
          structureId: "right-atrium",
        },
        {
          text: "Then it drops into the right ventricle, the pump for your lungs.",
          structureId: "right-ventricle",
        },
        {
          text: "Each beat pushes it out through this artery.",
          structureId: "pulmonary-trunk",
        },
      ],
      question: {
        question: "Where does the right side of your heart send blood?",
        options: ["To my lungs", "To my brain", "Straight back to my legs"],
        answer: 0,
        explanation:
          "The right side pumps blood to your lungs. The left side pumps it to the rest of your body, your brain and legs included.",
      },
    },
    {
      id: "lungs",
      label: "Through the lungs",
      model: lungsModel,
      span: 280,
      captions: [
        {
          text: "Your lungs sit on either side of your heart. The air you breathe in comes down your windpipe.",
          structureId: "FMA7394",
          view: "Anterior",
        },
        {
          text: "The airways branch again and again, down to millions of tiny air sacs. There, blood picks up oxygen and drops off carbon dioxide for you to breathe out.",
          structureId: "FMA26661",
        },
      ],
      question: {
        question: "What does blood pick up in your lungs?",
        options: ["Oxygen", "Carbon dioxide", "Sugar"],
        answer: 0,
        explanation:
          "Blood picks up oxygen in your lungs and leaves carbon dioxide behind, which you breathe out.",
      },
    },
    {
      id: "out",
      label: "Out to the body",
      model: heartModel,
      span: 120,
      captions: [
        {
          text: "Blood full of oxygen comes back to the left atrium, at the back of your heart.",
          structureId: "left-atrium",
          view: "Posterior",
        },
        {
          text: "It passes into the left ventricle, the strongest part of your heart.",
          structureId: "left-ventricle",
          view: "Anterior",
        },
        {
          text: "One squeeze sends it up into the aorta, your largest artery, and on to your whole body.",
          structureId: "ascending-aorta",
        },
      ],
      question: {
        question: "Why is the left ventricle the strongest?",
        options: [
          "It pumps blood to my whole body",
          "It holds blood while I sleep",
          "It pumps blood to my lungs",
        ],
        answer: 0,
        explanation:
          "The left ventricle pushes blood all the way around your body. The right ventricle only has to reach your lungs, which are close by.",
      },
    },
    {
      id: "coronaries",
      label: "Feeding the heart",
      model: heartModel,
      span: 120,
      captions: [
        {
          text: "Your heart muscle needs its own blood supply. This artery feeds most of the left side.",
          structureId: "left-coronary",
          view: "Anterior",
        },
        {
          text: "This one feeds most of the right side. Both start where the aorta leaves your heart.",
          structureId: "right-coronary",
        },
      ],
      question: {
        question: "What do the coronary arteries do?",
        options: [
          "Carry blood to the heart muscle itself",
          "Carry blood from the heart to the lungs",
          "Carry used blood back to the heart",
        ],
        answer: 0,
        explanation:
          "The coronary arteries lie on the surface of your heart and bring its muscle the oxygen it needs to keep beating.",
      },
    },
  ],
}

export function Example() {
  return <OrganTour tour={bloodThroughTheHeart} />
}
