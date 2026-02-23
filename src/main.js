import {
  createProductListLoadingPage,
  createProductListPage,
  createProductListCategory1Section,
  createProductListCategory2Section,
} from "./pages/ProductListPage.js";
import { createProductDetailLoadingPage, createProductDetailPage } from "./pages/ProductDetailPage.js";
import { createNotFoundPage } from "./pages/NotFoundPage.js";
import { createCartEmptyModal, createCartModal, createCartModalWithSelection } from "./features/cart/CartModal.js";
import { createToast } from "./components/Toast.js";

const enableMocking = () =>
  import("./mocks/browser.js").then(({ worker }) =>
    worker.start({
      onUnhandledRequest: "bypass",
    }),
  );

function main() {
  document.body.innerHTML = `
    ${createProductListLoadingPage()}
    <br />
    ${createProductListPage(4)}
    <br />
    ${createProductListCategory1Section()}
    <br />
    ${createProductListCategory2Section()}
    <br />
    ${createToast()}
    <br />
    ${createCartEmptyModal()}
    <br />
    ${createCartModal()}
    <br />
    ${createCartModalWithSelection()}
    <br />
    ${createProductDetailLoadingPage()}
    <br />
    ${createProductDetailPage(1)}
    <br />
    ${createNotFoundPage()}
  `;
}

// 애플리케이션 시작
if (import.meta.env.MODE !== "test") {
  enableMocking().then(main);
} else {
  main();
}
