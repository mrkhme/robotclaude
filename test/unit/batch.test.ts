import { expect, test } from "vitest";
import { batch } from "../../src/batch";
import { normalize } from "../../src/search";
import { parse, type Source } from "../../src/source";

function resource(
  name: string,
  keywords: string[],
  resources: string[] = [],
): Source {
  return {
    kind: "Resource",
    path: "resources/" + name + ".resource",
    revision: 1,
    ...parse("*** Keywords ***\n" + keywords.join("\n")),
    resources,
  };
}
const auth = resource("auth", ["Log In As Customer", "Reset Account"]);
const admin = resource("admin", ["Reset Account"]);
const session = resource("session", ["Start Session"], ["indirect.resource"]);
const indirect = resource("indirect", ["Check Connection"]);
const library: Source = {
  ...resource("", ["Append To List", "Get From List"]),
  kind: "Library",
  path: "Collections",
};
const demo = [auth, admin, session, indirect, library];
const authRow = "Resource    ../resources/auth.resource";
const libraryRow = "Library    Collections";
const sessionRow = "Resource    ../resources/session.resource";
const header = "*** Settings ***\n";
function body(names: string[]) {
  return "*** Test Cases ***\nExample\n    " + names.join("\n    ");
}
function run(
  names: string[],
  choices = new Map<string, string | null>(),
  sources = demo,
  text = body(names),
) {
  const calls = names.map((name, i) => ({ name, lines: [i + 3] }));
  const { groups, edit } = batch(
    sources,
    "tests/demo.robot",
    text,
    calls,
    choices,
  );
  return {
    groups,
    result:
      edit && text.slice(0, edit.offset) + edit.text + text.slice(edit.offset),
  };
}

for (const names of [
  ["Start Session", "Check Connection"],
  ["check_connection", "START SESSION"],
]) {
  test("alleen noodzakelijke bronnen bij " + names[0], () => {
    const all = [...names, "Append To List", "Get From List"];
    expect(run(all).result).toBe(
      header + sessionRow + "\n" + libraryRow + "\n\n" + body(all),
    );
  });
}

test("kiezen, overslaan en herzien laten de onafhankelijke library intact", () => {
  const names = ["Log In As Customer", "Reset Account", "Append To List"];
  const { groups, result } = run(names);
  const [a, b] = groups[1].items;
  expect([a.path, b.path]).toEqual([admin.path, auth.path]);
  expect(groups[0].reason).toContain("Reset Account");
  expect(result).toBe(header + libraryRow + "\n\n" + body(names));
  const choices = new Map<string, string | null>();
  const key = normalize(names[1]);
  choices.set(key, a.id);
  expect(run(names, choices).result).toBe(
    header +
      "Resource    ../resources/admin.resource\n" +
      libraryRow +
      "\n\n" +
      body(names),
  );
  choices.set(key, null);
  expect(run(names, choices).result).toBe(result);
  choices.set(key, b.id);
  expect(run(names, choices).result).toBe(
    header + authRow + "\n" + libraryRow + "\n\n" + body(names),
  );
  choices.set(normalize(names[0]), null);
  expect(run(names, choices).result).toBe(result);
});

test("ook een indirecte bron kan een overgeslagen naam onbedoeld invullen", () => {
  const names = ["Check Connection", "Start Session", "Append To List"];
  const choices = new Map([["checkconnection", null]]);
  const { groups, result } = run(names, choices);
  expect(groups[1].reason).toContain("Check Connection");
  expect(result).toBe(header + libraryRow + "\n\n" + body(names));
});

test("bestaande en indirect geïmporteerde definitie blijven bruikbaar", () => {
  const names = ["Check Connection", "Reset Account", "Append To List"];
  const text = header + sessionRow + "\n" + authRow + "\n\n" + body(names);
  expect(run(names, undefined, demo, text).result).toBe(
    header +
      sessionRow +
      "\n" +
      authRow +
      "\n" +
      libraryRow +
      "\n\n" +
      body(names),
  );
});

test("bescherm bestaande aanroepen tegen nieuwe indirecte definities", () => {
  const names = ["Start Session", "Append To List"];
  const text = header + authRow + "\n\n" + body([...names, "reset_account"]);
  const sources = [
    auth,
    session,
    resource("indirect", ["Reset Account"]),
    library,
  ];
  const { groups, result } = run(names, undefined, sources, text);
  expect(groups[0].reason).toContain("Reset Account");
  expect(result).toBe(
    header +
      authRow +
      "\n" +
      libraryRow +
      "\n\n" +
      body([...names, "reset_account"]),
  );
});

test("bescherm gekwalificeerde aanroepen bij gelijke bestandsnamen", () => {
  const names = ["Start Session"];
  const text = header + authRow + "\n" + body([...names, "Auth.reset_account"]);
  for (const folder of ["other/auth", "other/customer"]) {
    const next = resource(folder, ["Start Session", "Reset Account"]);
    const { groups, result } = run(names, undefined, [auth, next], text);
    if (folder === "other/auth") {
      expect(groups[0].reason).toContain("Reset Account");
      expect(result).toBeUndefined();
    } else expect(result).toContain("other/customer.resource");
  }
});

test("blokkeer schaduwen van BuiltIn maar laat bestaande gedeelde afhankelijkheid toe", () => {
  const names = ["Start Session"];
  const text = body([...names, "Log"]);
  expect(
    run(names, undefined, [resource("session", ["Start Session", "Log"])], text)
      .result,
  ).toBeUndefined();
  const head = header + "Resource    ../resources/indirect.resource\n";
  const more = body([...names, "Check Connection"]);
  expect(run(names, undefined, demo, head + more).result).toBe(
    head + sessionRow + "\n" + more,
  );
});

test("cyclus, onbekende of onzekere afhankelijkheid blokkeert alleen de betrokken groep", () => {
  const names = ["Start Session", "Append To List"];
  for (const dep of [
    "session.resource",
    "missing.resource",
    "$" + "{VAR}/indirect.resource",
  ]) {
    const { groups, result } = run(names, undefined, [
      session,
      resource("indirect", ["Check Connection"], [dep]),
      library,
    ]);
    expect(groups[0].reason).toBeTruthy();
    expect(result).toBe(header + libraryRow + "\n\n" + body(names));
  }
});

for (const eol of ["\n", "\r\n"]) {
  test(
    "behoud BOM, commentaar, opmaak en vervolgregels met " +
      JSON.stringify(eol),
    () => {
      const names = ["Log In As Customer", "Append To List"];
      const convert = (s: string) => s.replaceAll("\n", eol);
      const intro = "\uFEFF# intro\n";
      const first = intro + header + "Variables  some.py\n...    arg\n";
      const tail = "# bewaar\n\n" + body(names);
      expect(run(names, undefined, demo, convert(first + tail)).result).toBe(
        convert(
          first +
            "Resource  ../resources/auth.resource\nLibrary  Collections\n" +
            tail,
        ),
      );
      expect(run(names, undefined, demo, convert(intro + tail)).result).toBe(
        convert(
          intro +
            "# bewaar\n\n" +
            header +
            authRow +
            "\n" +
            libraryRow +
            "\n\n" +
            body(names),
        ),
      );
      expect(
        run(
          names,
          undefined,
          demo,
          convert(header + first.slice(intro.length) + tail),
        ).result,
      ).toBeUndefined();
    },
  );
}
