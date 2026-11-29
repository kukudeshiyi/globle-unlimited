import { Component, ReactNode } from "react";
export default class GlobeBoundary extends Component<{
    children: ReactNode;
}, {
    failed: boolean;
}> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() { return this.state.failed ? <div className="globe-loading" role="alert"><p>The interactive globe could not load. You can still guess using the distance list.</p><button onClick={() => window.location.reload()}>Reload and retry</button></div> : this.props.children; }
}
