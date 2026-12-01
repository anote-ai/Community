import React from "react";

function Footer() {
  return (
    <footer className="text-gray-200 bg-gray-800">
      <div className="container px-5 py-24 mx-auto flex md:items-center lg:items-start md:flex-row md:flex-nowrap flex-wrap flex-col">
        <div className="md:w-1/12 lg:w-1/6 flex-shrink-0 md:mx-0 mx-auto text-center md:text-left">
          <nav className="list-none mb-10">
            <li className="mb-3">
              <span className="flex title-font font-medium items-center md:justify-start justify-center text-gray-900">
                <img
                  src={process.env.PUBLIC_URL + "/logo.png"}
                  alt="logo"
                  className="h-10 w-10"
                  loading="lazy"
                />
                <span className=" text-2xl text-white font-semibold font-['Arial']">
                  Anote
                </span>
              </span>
            </li>
            <li className="mb-3">
              {" "}
              <a
                className="mt-2 text-sm text-anoteblack-100 hover:text-turquoise-300 hover:cursor-pointer"
                href="https://anote.ai/docs/human-centered-ai/anotecentricai.html"
                target="_blank" rel="noreferrer"
              >
                Human Centered AI
              </a>
            </li>
            <li className="mb-3">
              <a
                className="mt-2 text-sm text-anoteblack-100 hover:text-turquoise-300 hover:cursor-pointer"
                href={"mailto:nvidra@anote.ai"}
                target="_blank" rel="noreferrer"
              >
                nvidra@anote.ai
              </a>
            </li>
          </nav>
        </div>
        <div className="flex-grow flex flex-wrap md:pl-20 -mb-10 md:mt-0 mt-10 md:text-left text-center">
          <div className="lg:w-1/5 md:w-1/2 w-full px-4">
            <h2 className="font-medium text-yellow-500 text-base lg:text-xl mb-3 font-['Arial']">
              Products
            </h2>
            <nav className="list-none mb-10">
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/labels"
                  target="_blank" rel="noreferrer"
                >
                  Data Labeler
                </a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/downloadprivategpt"
                  target="_blank" rel="noreferrer"
                >
                  Private Chatbot
                </a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/predict#Hallucinate"
                  target="_blank" rel="noreferrer"
                >
                  Model Inference
                </a>
              </li>
              {/* <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://upreach.ai"
                  target="_blank" rel="noreferrer"
                >
                  Upreach
                </a>
              </li> */}
              {/* <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://nwsltr.ai"
                  target="_blank" rel="noreferrer"
                >
                  AI Newsletter
                </a>
              </li> */}
            </nav>
          </div>
          <div className="lg:w-1/5 md:w-1/2 w-full px-4">
            <h2
              style={{ fontFamily: "Arial" }}
              className="font-medium text-yellow-500 text-base lg:text-xl mb-3"
            >
              Community
            </h2>
            <nav className="list-none mb-10">
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/community/events" target="_blank" rel="noreferrer">Events</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/community/members" target="_blank" rel="noreferrer">Members</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/community/content" target="_blank" rel="noreferrer">Content</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/community/agents" target="_blank" rel="noreferrer">Agents</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/community/news" target="_blank" rel="noreferrer">News</a>
              </li>
            </nav>
          </div>
          <div className="lg:w-1/5 md:w-1/2 w-full px-4">
            <h2
              style={{ fontFamily: "Arial" }}
              className="font-medium text-yellow-500 text-base lg:text-xl mb-3"
            >
              Technology
            </h2>
            <nav className="list-none mb-10 ">
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/docs/classification/active-classification.html"
                  target="_blank" rel="noreferrer"
                >
                  Text Classification
                </a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/docs/ner/namedentityrecognition.html"
                  target="_blank" rel="noreferrer"
                >
                  Named Entity Recognition
                </a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/docs/prompting/active-prompting.html"
                  target="_blank" rel="noreferrer"
                >
                  Question and Answering
                </a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/docs/evaluation/identifying-mislabels.html"
                  target="_blank" rel="noreferrer"
                >
                  Data Validation
                </a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote.ai/docs/fewshot/fewshotlearning.html"
                  target="_blank" rel="noreferrer"
                >
                  Few Shot Learning
                </a>
              </li>
            </nav>
          </div>
          <div className="lg:w-1/5 md:w-1/2 w-full px-4">
            <h2
              style={{ fontFamily: "Arial" }}
              className="font-medium text-yellow-500 text-base lg:text-xl mb-3"
            >
              Case Studies
            </h2>
            <nav className="list-none mb-10">
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/customers/openads" target="_blank" rel="noreferrer">OpenAds</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/customers/harvard-medical-school" target="_blank" rel="noreferrer">Harvard Medical</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/customers/weillcornell" target="_blank" rel="noreferrer">Weill Cornell</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/customers/nist" target="_blank" rel="noreferrer">NIST</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/customers/rutgers" target="_blank" rel="noreferrer">Rutgers</a>
              </li>
            </nav>
          </div>
          <div className="lg:w-1/5 md:w-1/2 w-full px-4">
            <h2
              style={{ fontFamily: "Arial" }}
              className="font-medium text-yellow-500 text-base lg:text-xl mb-3"
            >
              Company
            </h2>
            <nav className="list-none mb-10">
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://anote-ai.medium.com/"
                  target="_blank" rel="noreferrer"
                >
                  Blog
                </a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/faqs#FAQs" target="_blank" rel="noreferrer">Labeling FAQs</a>
              </li>
              <li className="mb-3">
                <a
                  className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer"
                  href="https://www.youtube.com/watch?v=7I_pBLjMNzs"
                  target="_blank" rel="noreferrer"
                >
                  Press
                </a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/contact#Contact" target="_blank" rel="noreferrer">Contact</a>
              </li>
              <li className="mb-3">
                <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/careers#Careers" target="_blank" rel="noreferrer">Careers</a>
              </li>
            </nav>
          </div>
        </div>
      </div>
      <div className="bg-gray-900">
        <div className="container mx-auto py-4 px-5 flex flex-wrap flex-col sm:flex-row">
          <p className="text-anoteblack-100 text-sm text-center sm:text-left">
            © 2023 Anote
            {/* <a
              href="https://twitter.com/knyttneve"
              rel="noopener noreferrer"
              className="text-anoteblack-100 ml-1"
              target="_blank" rel="noreferrer"
            >
              All rights reserved -
            </a> */}
          <span className="px-400 pl-1">
            <a className="text-gray-300 hover:text-turquoise-300 hover:cursor-pointer" href="https://anote.ai/privacypolicy" target="_blank" rel="noreferrer"> - Privacy Policy</a>
          </span>
          </p>
          <span className="inline-flex sm:ml-auto sm:mt-0 mt-2 justify-center sm:justify-start">
            <a
              className="text-anoteblack-100 cursor-pointer"
              href="https://anote-ai.medium.com/"
              target="_blank" rel="noreferrer"
            >
              <img
                className="w-5 h-5"
                src={process.env.PUBLIC_URL + "/landing_page_assets/social/medium.svg"}
                alt="Medium"
                loading="lazy"
              />
            </a>
            <a
              className="ml-3 text-anoteblack-100 cursor-pointer"
              href="https://www.linkedin.com/company/anote-ai"
              target="_blank" rel="noreferrer"
            >
              <svg
                fill="currentColor"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="0"
                className="w-5 h-5"
                viewBox="0 0 24 24"
              >
                <path
                  stroke="none"
                  d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"
                ></path>
                <circle cx="4" cy="4" r="2" stroke="none"></circle>
              </svg>
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
