import { useDoc } from "@docusaurus/plugin-content-docs/client";
import Translate from "@docusaurus/Translate";
import type { WrapperProps } from "@docusaurus/types";
import EditThisPage from "@theme-original/EditThisPage";
import type EditThisPageType from "@theme/EditThisPage";
import React, { JSX } from "react";
import { markdownPath } from "../../utils/markdown-path";

type Props = WrapperProps<typeof EditThisPageType>;

/**
 * « Éditer cette page », suivi du lien vers la version Markdown de la note
 * (fichier écrit au build par plugins/markdown-export.ts).
 * N'apparaît que dans le pied des notes : le site n'a pas de blog.
 */
export default function EditThisPageWrapper(props: Props): JSX.Element {
  const { metadata } = useDoc();

  // <a> et non <Link> : un fichier statique, pas une route de l'application
  return (
    <>
      <EditThisPage {...props} />
      <a className="er-markdown-link" href={markdownPath(metadata.permalink)} type="text/markdown">
        <Translate id="theme.docs.markdownVersion" description="Lien vers la version Markdown de la note">
          Version Markdown
        </Translate>
      </a>
    </>
  );
}
