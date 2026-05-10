import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Page from "@/app/page";
import { readDemoImageAsDataUrl } from "@/lib/demo-image";
import { readFileAsDataUrl, requestStyleTransfer, validateImageFile } from "@/lib/image";

vi.mock("@/lib/image", () => ({
  readFileAsDataUrl: vi.fn(),
  requestStyleTransfer: vi.fn(),
  validateImageFile: vi.fn()
}));
vi.mock("@/lib/demo-image", () => ({
  readDemoImageAsDataUrl: vi.fn()
}));

const readDemoImageAsDataUrlMock = vi.mocked(readDemoImageAsDataUrl);
const validateImageFileMock = vi.mocked(validateImageFile);
const readFileAsDataUrlMock = vi.mocked(readFileAsDataUrl);
const requestStyleTransferMock = vi.mocked(requestStyleTransfer);

type Deferred<T> = {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
};

function createDeferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((promiseResolve, promiseReject) => {
    resolve = promiseResolve;
    reject = promiseReject;
  });

  return { promise, resolve, reject };
}

function makeImage(name: string) {
  return new File([name], `${name}.png`, { type: "image/png" });
}

async function uploadImage(file: File) {
  await userEvent.upload(screen.getByLabelText("选择图片"), file);
}

beforeEach(() => {
  validateImageFileMock.mockReset();
  readFileAsDataUrlMock.mockReset();
  requestStyleTransferMock.mockReset();
  readDemoImageAsDataUrlMock.mockReset();
  validateImageFileMock.mockReturnValue({ ok: true });
  readDemoImageAsDataUrlMock.mockResolvedValue("data:image/png;base64,demo");
});

describe("Page upload flow", () => {
  it("can generate from the built-in demo image without opening a file", async () => {
    requestStyleTransferMock.mockResolvedValue({
      styledImageUrl: "data:styled-demo",
      palette: ["#10170f", "#d99a45"],
      message: "demo complete"
    });

    render(<Page />);

    await userEvent.click(screen.getByRole("button", { name: "使用示例图片" }));

    expect(validateImageFileMock).not.toHaveBeenCalled();
    expect(readFileAsDataUrlMock).not.toHaveBeenCalled();
    expect(readDemoImageAsDataUrlMock).toHaveBeenCalledOnce();
    expect(requestStyleTransferMock).toHaveBeenCalledWith("data:image/png;base64,demo");
    expect(await screen.findByText("demo complete")).toBeInTheDocument();
    expect(screen.getByAltText("幻想胶片版预览")).toHaveAttribute("src", "data:styled-demo");
  });

  it("keeps reset idle after a pending style transfer resolves late", async () => {
    const styleTransfer = createDeferred<{ styledImageUrl: string; palette: string[]; message: string }>();
    readFileAsDataUrlMock.mockResolvedValue("data:original-a");
    requestStyleTransferMock.mockReturnValue(styleTransfer.promise);

    render(<Page />);

    await uploadImage(makeImage("a"));
    expect(await screen.findByText("放映机正在显影")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "重新开始" }));
    expect(screen.getByText("等待第一张照片")).toBeInTheDocument();

    styleTransfer.resolve({ styledImageUrl: "data:styled-a", palette: [], message: "first complete" });

    await waitFor(() => expect(requestStyleTransferMock).toHaveBeenCalledTimes(1));
    expect(screen.getByText("等待第一张照片")).toBeInTheDocument();
    expect(screen.queryByText("first complete")).not.toBeInTheDocument();
    expect(screen.queryByAltText("幻想胶片版预览")).not.toBeInTheDocument();
  });

  it("keeps the second request result when the first request resolves last", async () => {
    const firstStyleTransfer = createDeferred<{ styledImageUrl: string; palette: string[]; message: string }>();
    const secondStyleTransfer = createDeferred<{ styledImageUrl: string; palette: string[]; message: string }>();
    readFileAsDataUrlMock.mockResolvedValueOnce("data:original-a").mockResolvedValueOnce("data:original-b");
    requestStyleTransferMock.mockReturnValueOnce(firstStyleTransfer.promise).mockReturnValueOnce(secondStyleTransfer.promise);

    render(<Page />);

    await uploadImage(makeImage("a"));
    expect(await screen.findByText("放映机正在显影")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "重新开始" }));
    await uploadImage(makeImage("b"));
    expect(await screen.findByAltText("原图预览")).toHaveAttribute("src", "data:original-b");

    secondStyleTransfer.resolve({ styledImageUrl: "data:styled-b", palette: [], message: "second complete" });
    expect(await screen.findByText("second complete")).toBeInTheDocument();
    expect(screen.getByAltText("幻想胶片版预览")).toHaveAttribute("src", "data:styled-b");

    firstStyleTransfer.resolve({ styledImageUrl: "data:styled-a", palette: [], message: "first complete" });

    await waitFor(() => expect(requestStyleTransferMock).toHaveBeenCalledTimes(2));
    expect(screen.getByText("second complete")).toBeInTheDocument();
    expect(screen.queryByText("first complete")).not.toBeInTheDocument();
    expect(screen.getByAltText("原图预览")).toHaveAttribute("src", "data:original-b");
    expect(screen.getByAltText("幻想胶片版预览")).toHaveAttribute("src", "data:styled-b");
  });

  it("disables upload immediately while file reading is pending", async () => {
    const fileRead = createDeferred<string>();
    readFileAsDataUrlMock.mockReturnValue(fileRead.promise);

    render(<Page />);

    await uploadImage(makeImage("a"));

    expect(screen.getByLabelText("选择图片")).toBeDisabled();
    await uploadImage(makeImage("b"));
    expect(readFileAsDataUrlMock).toHaveBeenCalledTimes(1);
  });
});
