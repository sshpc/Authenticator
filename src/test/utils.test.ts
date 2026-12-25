import "mocha";
import * as chai from "chai";
import { expect } from "chai";

import {
  getMatchedEntries,
  getSiteNameFromTab,
  getSiteNameFromTitleAndUrl,
} from "../utils";

describe("getSiteNameFromTitleAndUrl", () => {
  it("extracts the site name from a two level hostname", () => {
    expect(
      getSiteNameFromTitleAndUrl("GitHub", "https://github.com/")
    ).to.deep.equal(["GitHub", "github", "github.com"]);
  });

  it("extracts the site name from a multi level hostname", () => {
    expect(
      getSiteNameFromTitleAndUrl("Example", "https://www.example.com/login")
    ).to.deep.equal(["Example", "example", "www.example.com"]);
  });

  it("handles country code second level domains", () => {
    expect(
      getSiteNameFromTitleAndUrl("Example", "https://www.example.com.cn/")
    ).to.deep.equal(["Example", "example", "www.example.com.cn"]);
  });

  it("returns null name for missing url", () => {
    expect(getSiteNameFromTitleAndUrl("Title", null)).to.deep.equal([
      "Title",
      null,
    ]);
  });
});

describe("getSiteNameFromTab", () => {
  it("normalizes the tab title and uses the tab url", () => {
    expect(
      getSiteNameFromTab({
        title: "Sign in - GitHub!",
        url: "https://github.com/login",
      })
    ).to.deep.equal(["signingithub", "github", "github.com"]);
  });
});

describe("getMatchedEntries", () => {
  const entries = ([
    { issuer: "GitHub", account: "a" },
    { issuer: "Google", account: "b" },
    { issuer: "example.com::acme", account: "c" },
  ] as unknown) as OTPEntryInterface[];

  it("matches entries by issuer and host", () => {
    const matched = getMatchedEntries(
      getSiteNameFromTitleAndUrl(
        "Sign in - GitHub",
        "https://github.com/login"
      ),
      entries
    );
    expect(matched).to.have.length(1);
    expect((matched as OTPEntryInterface[])[0].issuer).to.equal("GitHub");
  });

  it("matches entries by explicit issuer host suffix", () => {
    const matched = getMatchedEntries(
      getSiteNameFromTitleAndUrl("Sign in", "https://login.acme.com/"),
      entries
    );
    expect(matched).to.have.length(1);
    expect((matched as OTPEntryInterface[])[0].issuer).to.equal(
      "example.com::acme"
    );
  });

  it("returns an empty list when nothing matches", () => {
    const matched = getMatchedEntries(
      getSiteNameFromTitleAndUrl("Example", "https://unrelated.org/"),
      entries
    );
    expect(matched).to.deep.equal([]);
  });
});
