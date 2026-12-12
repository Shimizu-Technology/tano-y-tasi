import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Footer } from "./Layout";

it("credits Shimizu Technology in the footer with a link to its site in a new tab", () => {
  render(<MemoryRouter><Footer /></MemoryRouter>);
  const credit = screen.getByRole("link", { name: "SHIMIZU TECHNOLOGY" });
  expect(credit).toHaveAttribute(
    "href",
    "https://shimizu-technology.com/?utm_source=tano-y-tasi&utm_medium=referral&utm_campaign=site-credit",
  );
  expect(credit).toHaveAttribute("target", "_blank");
  expect(credit).toHaveAttribute("rel", "noopener");
});
