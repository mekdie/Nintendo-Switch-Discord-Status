interface AboutProps {
  onClose: () => void;
}

export default function About({ onClose }: AboutProps) {
  const version = window.require("../package.json").version;

  return (
    <>
      <div className="aboutHeader">
        <h2 className="left">About</h2>
        <button
          onClick={onClose}
          className="closeButton"
          type="button"
          aria-label="Close About"
        >
          X
        </button>
      </div>
      <div className="aboutContainer left">
        <p>
          Nintendo Switch Discord Status v{version} is an unofficial
          continuation maintained by Mekdie. I took over maintenance after the
          hobby-grade Nintendo Switch Discord Status repository was archived and
          no longer maintained.
        </p>
        <p>
          The Nintendo Switch Discord Status fork was originally created by
          hobby-grade and builds on NS-RPC by Da532. Thanks also to Nora and
          karei for their contributions. Their original work remains credited.
        </p>
        <p>
          This project is not affiliated with Nintendo or Discord.
          <br />
          Shout out to "Electron in Action" by Steve Kinney. Thanks Brandon,
          Jake, &amp; Owen
          <br />
          Made with &hearts; on DevTerm
        </p>
      </div>
    </>
  );
}
