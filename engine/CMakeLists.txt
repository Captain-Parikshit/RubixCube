cmake_minimum_required(VERSION 3.16)
project(CubeMind LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 17)
add_library(cubemind STATIC src/core.cpp)
target_include_directories(cubemind PUBLIC include)
enable_testing()
add_executable(smoke tests/smoke.cpp)
target_link_libraries(smoke PRIVATE cubemind)
add_test(NAME smoke COMMAND smoke)

add_executable(search_test tests/search.cpp)
target_link_libraries(search_test PRIVATE cubemind)
add_test(NAME search_test COMMAND search_test)

add_executable(cube_search_test tests/cube_search.cpp)
target_link_libraries(cube_search_test PRIVATE cubemind)
add_test(NAME cube_search_test COMMAND cube_search_test)

add_executable(pattern_test tests/pattern.cpp)
target_link_libraries(pattern_test PRIVATE cubemind)
add_test(NAME pattern_test COMMAND pattern_test)

add_executable(twophase_test tests/twophase.cpp)
target_link_libraries(twophase_test PRIVATE cubemind)
add_test(NAME twophase_test COMMAND twophase_test)

add_executable(cube_benchmark tests/benchmark.cpp)
target_link_libraries(cube_benchmark PRIVATE cubemind)

add_executable(phase_coordinates_test tests/phase_coordinates.cpp)
target_link_libraries(phase_coordinates_test PRIVATE cubemind)
add_test(NAME phase_coordinates_test COMMAND phase_coordinates_test)

add_executable(phase_search_test tests/phase_search.cpp)
target_link_libraries(phase_search_test PRIVATE cubemind)
add_test(NAME phase_search_test COMMAND phase_search_test)

add_executable(phase_two_test tests/phase_two.cpp)
target_link_libraries(phase_two_test PRIVATE cubemind)
add_test(NAME phase_two_test COMMAND phase_two_test)

add_executable(two_phase_solver_test tests/two_phase_solver.cpp)
target_link_libraries(two_phase_solver_test PRIVATE cubemind)
add_test(NAME two_phase_solver_test COMMAND two_phase_solver_test)

add_executable(deep_benchmark tests/deep_benchmark.cpp)
target_link_libraries(deep_benchmark PRIVATE cubemind)
