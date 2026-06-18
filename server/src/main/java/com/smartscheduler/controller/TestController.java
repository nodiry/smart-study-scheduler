package com.smartscheduler.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.smartscheduler.dto.TestResultRequest;
import com.smartscheduler.model.User;
import com.smartscheduler.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/test")
public class TestController {

    private static final Set<String> VALID_LANGS = Set.of("en", "ko", "ru");

    @Autowired private UserRepository userRepository;
    @Autowired private ObjectMapper objectMapper;

    private JsonNode oceanJson;
    private JsonNode asrsJson;
    private JsonNode mctqJson;

    @PostConstruct
    public void loadAssets() throws IOException {
        oceanJson = objectMapper.readTree(getClass().getResourceAsStream("/assets/ocean.json"));
        asrsJson  = objectMapper.readTree(getClass().getResourceAsStream("/assets/asrs.json"));
        mctqJson  = objectMapper.readTree(getClass().getResourceAsStream("/assets/mctq.json"));
    }

    @GetMapping("/questions")
    public ResponseEntity<?> getQuestions(
            @RequestParam(defaultValue = "en") String lang,
            HttpServletRequest request) {

        String l = VALID_LANGS.contains(lang) ? lang : "en";

        // ocean: spread questions[l] + add results from metadata[l]
        ObjectNode oceanResult = objectMapper.createObjectNode();
        JsonNode questions = oceanJson.path("questions");
        JsonNode questionsLang = questions.has(l) ? questions.get(l) : questions.path("en");
        if (questionsLang.isObject()) {
            questionsLang.fields().forEachRemaining(e -> oceanResult.set(e.getKey(), e.getValue()));
        }
        JsonNode metadata = oceanJson.path("metadata");
        JsonNode metaLang = metadata.has(l) ? metadata.get(l) : metadata.path("en");
        JsonNode results = metaLang.path("results");
        oceanResult.set("results", results.isMissingNode() ? objectMapper.createArrayNode() : results);

        JsonNode asrsResult = asrsJson.has(l) ? asrsJson.get(l) : asrsJson.path("en");
        JsonNode mctqResult = mctqJson.has(l) ? mctqJson.get(l) : mctqJson.path("en");

        Map<String, JsonNode> response = new LinkedHashMap<>();
        response.put("ocean", oceanResult);
        response.put("asrs",  asrsResult.isMissingNode()  ? objectMapper.createObjectNode() : asrsResult);
        response.put("mctq",  mctqResult.isMissingNode()  ? objectMapper.createObjectNode() : mctqResult);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/ocean")
    public ResponseEntity<?> submitOcean(@RequestBody TestResultRequest body, HttpServletRequest request) {
        return saveTestResult(request, user -> user.setOcean(body.getResult()));
    }

    @PostMapping("/asrs")
    public ResponseEntity<?> submitAsrs(@RequestBody TestResultRequest body, HttpServletRequest request) {
        return saveTestResult(request, user -> user.setAsrs(body.getResult()));
    }

    @PostMapping("/mctq")
    public ResponseEntity<?> submitMctq(@RequestBody TestResultRequest body, HttpServletRequest request) {
        return saveTestResult(request, user -> user.setMctq(body.getResult()));
    }

    private ResponseEntity<?> saveTestResult(HttpServletRequest request, java.util.function.Consumer<User> apply) {
        String userId = (String) request.getAttribute("userId");
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("message", "Not found"));
        }
        apply.accept(user);
        user = userRepository.save(user);
        return ResponseEntity.ok(Map.of("user", user));
    }
}
