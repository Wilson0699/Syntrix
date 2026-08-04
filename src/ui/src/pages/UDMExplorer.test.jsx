import { render, screen } from "@testing-library/react";
import UDMExplorer from "./UDMExplorer";

test("renders the UDM explorer shell", () => {
  render(<UDMExplorer />);
  expect(screen.getByText(/UDM Explorer/i)).toBeInTheDocument();
});
