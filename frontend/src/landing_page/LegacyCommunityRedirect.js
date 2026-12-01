import { Navigate, useLocation, useParams } from "react-router-dom";

// community.anote.ai used /community/<page> for portal pages; inside the app
// mounted at anote.ai/community those are now /<page>.
export default function LegacyCommunityRedirect() {
  const params = useParams();
  const location = useLocation();
  return (
    <Navigate
      replace
      to={{ pathname: "/" + (params["*"] || ""), search: location.search, hash: location.hash }}
    />
  );
}
