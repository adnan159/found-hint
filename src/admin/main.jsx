import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import App from "./App";
import { openExtensions } from "./lib/extensions";
import { store } from "./store";

const mountEl = document.getElementById("fhint-app");

openExtensions();

if (mountEl) {
  const root = createRoot(mountEl);
  root.render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
}
