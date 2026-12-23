import { useEffect, useRef, useState } from "react";
import { useApp } from "../contexte.jsx";

export function Dialogue({ titre, onFermer, children }) {
  const boite = useRef();
  useEffect(() => {
    const element = boite.current;
    if (!element.open) element.showModal();
  }, []);
  return (
    <dialog ref={boite} onClose={onFermer}>
      <h3>{titre}</h3>
      {children}
    </dialog>
  );
}

/** Bouton qui demande confirmation dans la page avant d'agir. */
export function BoutonConfirme({ question, detail = "Cette action est définitive.", action, children, className = "danger" }) {
  const { dire } = useApp();
  const [ouvert, setOuvert] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const confirmer = async () => {
    setOccupe(true);
    try {
      await action();
      setOuvert(false);
    } catch (e) {
      dire(e.message);
    }
    setOccupe(false);
  };
  return (
    <>
      <button type="button" className={className} onClick={() => setOuvert(true)}>{children}</button>
      {ouvert && (
        <Dialogue titre={question} onFermer={() => setOuvert(false)}>
          <p>{detail}</p>
          <div className="boutons" style={{ marginTop: 18 }}>
            <button type="button" className="danger" disabled={occupe} onClick={confirmer}>Confirmer</button>
            <button type="button" className="contour" onClick={() => setOuvert(false)}>Annuler</button>
          </div>
        </Dialogue>
      )}
    </>
  );
}

/** Copie un message WhatsApp et le montre, car certains navigateurs refusent la copie. */
export function BoutonMessage({ texte, children, className = "contour" }) {
  const [copie, setCopie] = useState(null);
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(true);
    } catch {
      setCopie(false);
    }
  };
  return (
    <>
      <button type="button" className={className} onClick={copier}>{children}</button>
      {copie !== null && (
        <Dialogue titre={copie ? "Message copié" : "Message à copier"} onFermer={() => setCopie(null)}>
          <p className="discret" style={{ marginBottom: 12 }}>
            {copie ? "Collez-le dans WhatsApp." : "Sélectionnez le texte, puis collez-le dans WhatsApp."}
          </p>
          <textarea readOnly aria-label="Message" value={texte} />
          <div className="boutons" style={{ marginTop: 14 }}>
            <button type="button" onClick={() => setCopie(null)}>Fermer</button>
          </div>
        </Dialogue>
      )}
    </>
  );
}
