import { __ } from "@wordpress/i18n";
import { ArrowLeftIcon, ImageIcon, PhoneIcon, Share2Icon } from "lucide-react";
import { Link } from "react-router";
import CardSkeleton from "@/components/CardSkeleton";
import { TextField } from "@/components/FormField";
import LoadError from "@/components/LoadError";
import Panel from "@/components/Panel";
import RequestError from "@/components/RequestError";
import SaveRow from "@/components/SaveRow";
import ScreenTitleBar from "@/components/ScreenTitleBar";
import SocialIcon from "@/components/SocialIcon";
import { pillLink } from "@/components/location-bar/styles";
import useSelectedLocation from "@/hooks/useSelectedLocation";
import IdentityCard from "./components/IdentityCard";
import useBusinessDetails from "./hooks/useBusinessDetails";
import { NETWORKS, contactFields, presentationFields } from "./lib/details";

/**
 * The business details that are not part of the Google profile, one level
 * under Business Profile. Every location reads from here.
 */
export default function BusinessPage() {
  const { ready } = useSelectedLocation();
  const details = useBusinessDetails();
  const { field } = details;
  const texts = (fields) =>
    fields.map(({ key, ...props }) => (
      <TextField key={key} {...field(key)} {...props} />
    ));

  return (
    <>
      <ScreenTitleBar
        title={__("Business details", "foundhint-local-seo")}
        hint={__(
          "The details customers and search engines see. Everything else in FoundHint reads from here, so it only needs entering once.",
          "foundhint-local-seo",
        )}
        ready={ready}
        actions={
          <Link to="/business" className={pillLink}>
            <ArrowLeftIcon aria-hidden="true" className="fhint:size-3.5" />
            {__("Business Profile", "foundhint-local-seo")}
          </Link>
        }
      />

      {details.loaded ? (
        <form onSubmit={details.onSave} className="fhint:grid fhint:gap-5">
          <RequestError error={details.saveError} />
          <IdentityCard field={field} />
          <Panel
            icon={PhoneIcon}
            title={__("Contact", "foundhint-local-seo")}
            description={__(
              "Locations can override these; leave a location's field empty to use the business value.",
              "foundhint-local-seo",
            )}
            bodyClassName="fhint:md:grid-cols-3"
          >
            {texts(contactFields())}
          </Panel>
          <Panel
            icon={ImageIcon}
            title={__("Presentation", "foundhint-local-seo")}
            bodyClassName="fhint:md:grid-cols-3"
          >
            {texts(presentationFields())}
          </Panel>
          <Panel
            icon={Share2Icon}
            title={__("Social profiles", "foundhint-local-seo")}
            description={__(
              "The profiles that belong to this business.",
              "foundhint-local-seo",
            )}
            bodyClassName="fhint:md:grid-cols-2"
          >
            {NETWORKS.map(({ key, network, title }) => (
              <TextField
                key={key}
                {...field(key)}
                type="url"
                placeholder="https://"
                title={title}
                icon={
                  <SocialIcon
                    network={network}
                    size={16}
                    className="fhint:text-muted-strong"
                  />
                }
              />
            ))}
          </Panel>
          <SaveRow
            dirty={details.dirty}
            saving={details.saving}
            label={__("Save Details", "foundhint-local-seo")}
          />
        </form>
      ) : details.error ? (
        <LoadError
          error={details.error}
          title={__(
            "Your business details could not be loaded",
            "foundhint-local-seo",
          )}
          onRetry={details.refetch}
        />
      ) : (
        <CardSkeleton cards={[4, 1, 1, 4]} />
      )}
    </>
  );
}
