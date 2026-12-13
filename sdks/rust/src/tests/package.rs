use std::fs;
use std::path::PathBuf;

use crate::constants;

const DEPENDENCIES: [&str; 4] = ["hmac", "serde_json", "sha2", "ureq"];
const WRITTEN_MANIFEST: &str = "Cargo.toml.orig";

fn root() -> PathBuf {
    PathBuf::from(env!("CARGO_MANIFEST_DIR"))
}

fn read(path: &str) -> String {
    fs::read_to_string(root().join(path)).unwrap_or_else(|_| panic!("{path} is missing"))
}

fn manifest() -> String {
    let written = root().join(WRITTEN_MANIFEST);
    fs::read_to_string(written).unwrap_or_else(|_| read("Cargo.toml"))
}

fn sources(folder: &str) -> Vec<String> {
    let mut names: Vec<String> = fs::read_dir(root().join(folder))
        .expect("a folder of sources")
        .filter_map(|entry| entry.ok())
        .filter_map(|entry| entry.file_name().into_string().ok())
        .filter_map(|name| name.strip_suffix(".rs").map(str::to_string))
        .collect();
    names.sort();
    names
}

#[test]
fn the_manifest_names_the_crate_its_version_and_what_it_installs() {
    let manifest = manifest();
    assert!(manifest.contains("name = \"opensend\"\n"));
    assert!(manifest.contains(&format!("version = \"{}\"\n", crate::VERSION)));
    assert!(manifest.contains("license = \"MIT\"\n"));
    let (_, listed) = manifest
        .split_once("[dependencies]\n")
        .expect("a list of dependencies");
    let names: Vec<&str> = listed
        .lines()
        .take_while(|line| !line.starts_with('['))
        .filter_map(|line| line.split_once(" = "))
        .map(|(name, _)| name)
        .collect();
    assert_eq!(names, DEPENDENCIES);
}

#[test]
fn holds_what_it_names() {
    assert!(read("LICENSE").starts_with("MIT License"));
    assert!(read("README.md").contains("cargo add opensend"));
    assert!(read("src/lib.rs").contains("#![forbid(unsafe_code)]"));
}

#[test]
fn names_its_version_wherever_it_says_who_calls() {
    assert_eq!(crate::VERSION, constants::VERSION);
    assert_eq!(
        constants::AGENT,
        format!("opensend-rust/{}", crate::VERSION)
    );
}

#[test]
fn every_group_is_a_file_the_index_names_and_a_function_of_the_client() {
    let index = read("src/resources/mod.rs");
    let groups: Vec<String> = sources("src/resources")
        .into_iter()
        .filter(|name| name != "mod")
        .collect();
    assert!(groups.len() > 20);
    for group in &groups {
        assert!(index.contains(&format!("mod {group};\n")), "{group}");
        assert!(index.contains(&format!("pub fn {group}(&self)")), "{group}");
    }
    assert_eq!(index.matches("pub fn ").count(), groups.len());
    assert_eq!(index.matches("\nmod ").count() + 1, groups.len());
}

#[test]
fn every_call_goes_through_the_one_sender() {
    for group in sources("src/resources") {
        let source = read(&format!("src/resources/{group}.rs"));
        let calls = source.matches("-> Result<Value, Error> {").count();
        assert_eq!(
            calls,
            source.matches("self.client.transmit(").count(),
            "{group}"
        );
    }
}
