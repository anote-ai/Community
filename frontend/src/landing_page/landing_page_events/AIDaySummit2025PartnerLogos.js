const companies = [
    { name: "Break Through Tech", logo: (process.env.PUBLIC_URL + "/aiday_logos/BTTnew.png") },
    { name: "CIBC", logo: (process.env.PUBLIC_URL + "/aiday_logos/CIBCnew.png") },
    { name: "Mindstone", logo: (process.env.PUBLIC_URL + "/aiday_logos/Mindstone.png") },
    { name: "MLOps Community", logo: (process.env.PUBLIC_URL + "/aiday_logos/mlops.png") },
    // { name: "AI Camp", logo: (process.env.PUBLIC_URL + "/aiday_logos/AICampnew.png") },
    { name: "Columbia Devfest", logo: (process.env.PUBLIC_URL + "/aiday_logos/Columbianewer.png") },
    { name: "Digestible AI", logo: (process.env.PUBLIC_URL + "/aiday_logos/DigestibleAInew.png") },
    { name: "Cornell Tech", logo: (process.env.PUBLIC_URL + "/aiday_logos/CornellTech.png") },
    { name: "AI Furnace", logo: (process.env.PUBLIC_URL + "/aiday_logos/AIFurnace.png") },
  ];

  function AIDaySummit2025PartnerLogos() {
    return (
      <div className="bg-gray-900 text-white pb-8 px-20 mx-[2%]">
        <div>
          <h2 className="text-xl sm:text-xl lg:text-2xl font-bold text-center mb-6">
            Partnering with Leading AI Organizations
          </h2>
        </div>
        {/* Responsive Grid */}
        <div className="px-4">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-5 justify-items-center">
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

  export default AIDaySummit2025PartnerLogos;
