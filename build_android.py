"""Package the unchanged web build in a small, offline Android WebView APK."""

import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from zipfile import ZipFile

from build_web import OUTPUT, PROJECT, WEB, build_web

ANDROID = PROJECT / "android"
WEB_FILES = ("index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "sw.js")
KEYSTORE = PROJECT / ".build" / "practice-local.jks"


def run(*args: Path | str) -> None:
    subprocess.run([str(arg) for arg in args], check=True)


def choose_path(explicit: Path | None, candidates: list[Path], required: str) -> Path:
    for candidate in [explicit] if explicit else candidates:
        if candidate and (candidate / required).is_file():
            return candidate.resolve()
    raise FileNotFoundError(f"Could not find {required}; pass the corresponding SDK or JDK path.")


def choose_tool_directory(root: Path, stem: str, required: str) -> Path:
    def version(candidate: Path) -> tuple[int, ...]:
        parts = candidate.name.removeprefix(stem).split(".")
        return tuple(int(part) for part in parts) if all(part.isdigit() for part in parts) else ()

    candidates = [candidate for candidate in root.iterdir() if version(candidate) and (candidate / required).is_file()]
    if not candidates:
        raise FileNotFoundError(f"No installed version contains {required} under {root}.")
    return max(candidates, key=version)


def stage_key(work: Path, jdk: Path) -> Path:
    """Create and retain a project-only local signing key for subsequent installs."""
    staged = work / "practice-local.jks"
    if not KEYSTORE.exists():
        run(jdk / "bin/keytool.exe", "-genkeypair", "-noprompt", "-keystore", staged,
            "-storetype", "JKS", "-storepass", "android", "-keypass", "android",
            "-alias", "practice-local", "-keyalg", "RSA", "-keysize", "2048",
            "-validity", "10000", "-dname", "CN=Puppet Practice Local Build")
        KEYSTORE.parent.mkdir(exist_ok=True)
        shutil.copy2(staged, KEYSTORE)
    else:
        shutil.copy2(KEYSTORE, staged)
    return staged


def build_apk(sdk: Path, jdk: Path) -> None:
    build_web()
    tools = choose_tool_directory(sdk / "build-tools", "", "aapt2.exe")
    platform = choose_tool_directory(sdk / "platforms", "android-", "android.jar") / "android.jar"
    java = jdk / "bin/java.exe"
    with tempfile.TemporaryDirectory(prefix="puppet-practice-") as directory:
        work = Path(directory)
        assets = work / "assets" / "web"
        icons = work / "res" / "mipmap-xxxhdpi"
        classes = work / "classes"
        dex = work / "dex"
        for folder in (assets, icons, classes, dex):
            folder.mkdir(parents=True, exist_ok=True)
        for name in WEB_FILES:
            shutil.copy2(WEB / name, assets / name)
        shutil.copy2(WEB / "icon-192.png", icons / "launcher.png")
        manifest = work / "AndroidManifest.xml"
        activity = work / "PracticeActivity.java"
        shutil.copy2(ANDROID / manifest.name, manifest)
        shutil.copy2(ANDROID / activity.name, activity)

        resources = work / "resources.zip"
        unsigned = work / "unsigned.apk"
        run(tools / "aapt2.exe", "compile", "--dir", work / "res", "-o", resources)
        run(tools / "aapt2.exe", "link", "-I", platform, "--manifest", manifest,
            "-A", assets.parent, "-o", unsigned, resources)
        run(jdk / "bin/javac.exe", "--release", "11", "-encoding", "UTF-8", "-classpath",
            platform, "-d", classes, activity)
        compiled = sorted(classes.rglob("*.class"))
        run(java, "-cp", tools / "lib/d8.jar", "com.android.tools.r8.D8", "--min-api", "29", "--lib", platform,
            "--output", dex, *compiled)
        with ZipFile(unsigned, "a") as archive:
            archive.write(dex / "classes.dex", "classes.dex")

        aligned = work / "aligned.apk"
        signed = work / "PuppetPractice.apk"
        run(tools / "zipalign.exe", "-f", "4", unsigned, aligned)
        key = stage_key(work, jdk)
        signer = [java, "-jar", tools / "lib/apksigner.jar"]
        run(*signer, "sign", "--ks", key, "--ks-key-alias", "practice-local",
            "--ks-pass", "pass:android", "--key-pass", "pass:android", "--out", signed, aligned)
        run(*signer, "verify", "--verbose", signed)
        run(tools / "zipalign.exe", "-c", "4", signed)

        with ZipFile(signed) as archive:
            for name in WEB_FILES:
                if archive.read(f"assets/web/{name}") != (WEB / name).read_bytes():
                    raise ValueError(f"APK asset differs from the browser build: {name}")
        output = OUTPUT / signed.name
        shutil.copy2(signed, output)
        print(f"Android package: {output}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdk", type=Path)
    parser.add_argument("--jdk", type=Path)
    options = parser.parse_args()
    sdk = choose_path(options.sdk, [Path(value) for value in [os.getenv("ANDROID_SDK_ROOT"),
                      os.getenv("ANDROID_HOME"), "D:/Android/sdk"] if value], "platform-tools/adb.exe")
    jdk = choose_path(options.jdk, [Path(value) for value in ["D:/Program Files/Java/jdk-25.0.2",
                      os.getenv("JAVA_HOME")] if value], "bin/javac.exe")
    build_apk(sdk, jdk)
