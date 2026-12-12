import { CONFIDENTIALITE, GLOSSAIRE, PIEGES_TRANSVERSES, SOURCES } from "@content/reperes";

export function VueReperes() {
  return (
    <>
      <p className="chapeau">Les pièges communs aux trois méthodes, le vocabulaire et les sources sur lesquelles l'outil s'appuie.</p>
      <h2>Pièges communs</h2>
      <div className="tableau-conteneur">
        <table>
          <caption className="sr-only">Pièges communs aux trois méthodes</caption>
          <thead>
            <tr>
              <th scope="col">Piège</th>
              <th scope="col">Pourquoi c'est un problème</th>
            </tr>
          </thead>
          <tbody>
            {PIEGES_TRANSVERSES.map((p) => (
              <tr key={p.piege}>
                <th scope="row">{p.piege}</th>
                <td>{p.pourquoi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Vocabulaire</h2>
      <dl>
        {GLOSSAIRE.map((g) => (
          <div key={g.terme} style={{ marginBottom: "var(--e3)" }}>
            <dt style={{ fontWeight: 600 }}>{g.terme}</dt>
            <dd style={{ margin: 0, maxWidth: "var(--mesure)" }}>{g.definition}</dd>
          </div>
        ))}
      </dl>

      <h2>Confidentialité</h2>
      <ul>
        {CONFIDENTIALITE.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      <h2>Sources</h2>
      <ul className="liste-sources">
        {SOURCES.map((s) => (
          <li key={s.reference}>
            {s.reference}
            <span className="apport">{s.apport}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
