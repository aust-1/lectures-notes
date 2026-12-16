import Head from "@docusaurus/Head";
import { useDoc } from "@docusaurus/plugin-content-docs/client";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Metadata from "@theme-original/DocItem/Metadata";
import React, { JSX } from "react";
import { markdownPath } from "../../../utils/markdown-path";

/**
 * Métadonnées de la note, plus <link rel="alternate" type="text/markdown"> vers sa version Markdown
 * (écrite au build par plugins/markdown-export.ts), pour les outils qui la cherchent dans le <head>.
 */
export default function MetadataWrapper(): JSX.Element {
  const { metadata } = useDoc();
  const { siteConfig } = useDocusaurusContext();
  const href = new URL(markdownPath(metadata.permalink), siteConfig.url).href;

  return (
    <>
      <Metadata />
      {/* children en prop : @docusaurus/module-type-aliases est installé en deux versions (3.8 et 3.9),
          qui déclarent chacune Head, et tsc refuse alors ses enfants JSX */}
      <Head children={<link rel="alternate" type="text/markdown" href={href} title="Version Markdown" />} />
    </>
  );
}
