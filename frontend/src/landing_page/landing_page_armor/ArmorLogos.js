const companies = [
    { name: "Airbus", logo: (process.env.PUBLIC_URL + "/armor_logos/AirbusNew.png") },
    { name: "Air Liquide", logo: (process.env.PUBLIC_URL + "/armor_logos/AIR_LIQUIDE.png") },
    { name: "AI Camp", logo: (process.env.PUBLIC_URL + "/armor_logos/AICamp.png") },
    { name: "ARCS", logo: (process.env.PUBLIC_URL + "/armor_logos/ARCS.png") },
    { name: "Battelle", logo: (process.env.PUBLIC_URL + "/armor_logos/BATTELLE.png") },
    { name: "Boeing", logo: (process.env.PUBLIC_URL + "/armor_logos/Boeing.png") },
    { name: "Brown", logo: (process.env.PUBLIC_URL + "/armor_logos/BrownU.png") },
    { name: "CIBC", logo: (process.env.PUBLIC_URL + "/armor_logos/CIBC.png") },
    { name: "Clarkson", logo: (process.env.PUBLIC_URL + "/armor_logos/ClarksonU.png") },
    { name: "Corning", logo: (process.env.PUBLIC_URL + "/armor_logos/Corning.png") },
    { name: "General Dynamics", logo: (process.env.PUBLIC_URL + "/armor_logos/GeneralDynamics.png") },
    { name: "Georgia Southern", logo: (process.env.PUBLIC_URL + "/armor_logos/GeorgiaSouthern.png") },
    { name: "GUS", logo: (process.env.PUBLIC_URL + "/armor_logos/gus.png") },
    { name: "Mindstone", logo: (process.env.PUBLIC_URL + "/armor_logos/Mindstone.png") },
    { name: "MITRE", logo: (process.env.PUBLIC_URL + "/armor_logos/Mitre.png") },
    { name: "National Renewable Energy Laboratory", logo: (process.env.PUBLIC_URL + "/armor_logos/National_Renewable_Energy_Laboratory.png") },
    { name: "NC State", logo: (process.env.PUBLIC_URL + "/armor_logos/ncstate.png") },
    { name: "NDSU", logo: (process.env.PUBLIC_URL + "/armor_logos/NDSU.png") },
    { name: "Nebraska", logo: (process.env.PUBLIC_URL + "/armor_logos/nebraska.png") },
    { name: "Pacific Northwest", logo: (process.env.PUBLIC_URL + "/armor_logos/pacificnorthwest.png") },
    { name: "Pfizer", logo: (process.env.PUBLIC_URL + "/armor_logos/Pfizer.png") },
    { name: "Pharma", logo: (process.env.PUBLIC_URL + "/armor_logos/pharma.png") },
    { name: "Plug", logo: (process.env.PUBLIC_URL + "/armor_logos/Plug.png") },
    { name: "Pratt & Whitney", logo: (process.env.PUBLIC_URL + "/armor_logos/PrattWhitney.png") },
    { name: "Purdue", logo: (process.env.PUBLIC_URL + "/armor_logos/purdue.png") },
    { name: "RPI", logo: (process.env.PUBLIC_URL + "/armor_logos/RPI.png") },
    { name: "RTX", logo: (process.env.PUBLIC_URL + "/armor_logos/RTX.png") },
    { name: "SDSU", logo: (process.env.PUBLIC_URL + "/armor_logos/SDSU.png") },
    { name: "Siemens", logo: (process.env.PUBLIC_URL + "/armor_logos/Siemens.png") },
    { name: "Sikorsky", logo: (process.env.PUBLIC_URL + "/armor_logos/Sikorsky.png") },
    { name: "SRI", logo: (process.env.PUBLIC_URL + "/armor_logos/SRI.png") },
    { name: "SWRI", logo: (process.env.PUBLIC_URL + "/armor_logos/SWRI.png") },
    { name: "Texas A&M", logo: (process.env.PUBLIC_URL + "/armor_logos/TexasAM.png") },
    { name: "UConn", logo: (process.env.PUBLIC_URL + "/armor_logos/uconn.png") },
    { name: "UCLA", logo: (process.env.PUBLIC_URL + "/armor_logos/UCLA.png") },
    { name: "UPR", logo: (process.env.PUBLIC_URL + "/armor_logos/UPR.png") },
    { name: "USF", logo: (process.env.PUBLIC_URL + "/armor_logos/USF.png") },
    { name: "Veritis", logo: (process.env.PUBLIC_URL + "/armor_logos/Veritis.png") },
    { name: "Virginia Tech", logo: (process.env.PUBLIC_URL + "/armor_logos/virginiatech.png") },
    { name: "Wayne State", logo: (process.env.PUBLIC_URL + "/armor_logos/WayneState.png") },
    { name: "WPI", logo: (process.env.PUBLIC_URL + "/armor_logos/WPI.png") },
    { name: "Yale", logo: (process.env.PUBLIC_URL + "/armor_logos/YaleU.png") },
];


  function ArmorLogos() {
    return (
      <div className="bg-gray-900 text-white pb-8 px-20 mx-[2%]">
        <div>
          <h2 className="text-2xl sm:text-2xl lg:text-3xl font-bold text-center mb-6">
            Partnering with Leading Organizations
          </h2>
        </div>
        <div className="flex flex-col md:flex-row justify-center space-y-4 md:space-y-0 md:space-x-6 mb-8">
          {/* <a
            href={process.env.PUBLIC_URL + "/armor/talentPortal"}
            className="btn-yellow mb-4 mr-4 sm:mb-0 w-full sm:w-auto flex justify-center items-center"
          >
            Join Talent Pool
          </a> */}
          <a
            // href="/armor/joinConsortium"
            href="mailto:nvidra@anote.ai"
            className="btn-yellow w-full sm:w-auto flex justify-center items-center"
          >
            Join Consortium
          </a>
          <a
            href="https://docs.google.com/spreadsheets/d/1Yb3zE-xvDUHsfiRaR75ggmMmOmkkgiDhgJ3WaVtRp10/edit?usp=sharing"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-black w-full sm:w-auto flex justify-center items-center"
          >
            Partner With Us
          </a>
        </div>
        {/* Responsive Grid */}
        <div className="px-4">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-5 justify-items-center">
            {companies.map((company, index) => (
              <div
                key={index}
                className="flex justify-center items-center w-28 h-20 bg-gray-900 rounded-lg p-2"
              >
                <img
                  src={company.logo}
                  alt={company.name}
                  className="object-contain max-h-16"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  export default ArmorLogos;
